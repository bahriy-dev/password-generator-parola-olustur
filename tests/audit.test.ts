import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import manifest from '../src/app/manifest';
import { getSecureRandomInt } from '../src/lib/crypto';
import { analyzePassword } from '../src/lib/entropy';
import { executeTool } from '../src/lib/tool-execution';
import { EFF_LARGE_SHA256, ENGLISH_WORDS, TURKISH_WORDS, WORDLIST_META } from '../src/lib/wordlists';

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...listSourceFiles(full));
    else if (/\.(ts|tsx|js|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

test('EFF Long Wordlist integrity and exact dynamic entropy table', () => {
  assert.equal(ENGLISH_WORDS.length, 7776);
  assert.equal(new Set(ENGLISH_WORDS).size, 7776);
  assert.equal(EFF_LARGE_SHA256, 'addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e');
  for (const word of ENGLISH_WORDS) {
    assert.match(word, /^[a-z-]+$/);
  }
  assert.equal(WORDLIST_META.en.count, 7776);
  assert.equal(WORDLIST_META.en.license, 'CC BY 3.0');

  const expected: Array<[number, number]> = [
    [3, 38.8],
    [4, 51.7],
    [5, 64.6],
    [6, 77.5],
    [7, 90.5],
    [8, 103.4],
  ];
  for (const [wordCount, bits] of expected) {
    const analysis = analyzePassword('abacus '.repeat(wordCount).trim(), 'passphrase', {
      passphraseOptions: {
        wordCount,
        separator: '-',
        capitalize: false,
        addNumber: false,
        addSymbol: false,
        language: 'en',
      },
    });
    assert.equal(analysis.entropyBits, bits, `wordCount=${wordCount}`);
  }
});

test('Expanded Turkish wordlist is clean, unique, ASCII-safe, and >= 1500 words', () => {
  assert.ok(TURKISH_WORDS.length >= 1500, `Expected >= 1500 words, got ${TURKISH_WORDS.length}`);
  assert.equal(new Set(TURKISH_WORDS).size, TURKISH_WORDS.length);
  for (const word of TURKISH_WORDS) {
    assert.match(word, /^[a-z]{3,14}$/);
  }
  assert.equal(WORDLIST_META.tr.count, TURKISH_WORDS.length);
});

test('Zero Math.random() calls exist in runtime application source code', () => {
  for (const dir of ['src/lib', 'src/components', 'src/app']) {
    for (const file of listSourceFiles(dir)) {
      const content = readFileSync(file, 'utf8');
      assert.doesNotMatch(content, /\bMath\.random\s*\(/, `Found Math.random() in ${file}`);
    }
  }
});

test('PWA manifest, Android 16 icons, Service Worker, and security.txt are valid', () => {
  const m = manifest();
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, '/');
  assert.ok(Array.isArray(m.icons));
  const has = (size: string, purpose: string) =>
    m.icons!.some((i) => i.sizes === size && i.purpose === purpose);
  assert.ok(has('192x192', 'any'), '192x192 any icon');
  assert.ok(has('512x512', 'any'), '512x512 any icon');
  assert.ok(has('192x192', 'maskable'), '192x192 maskable icon');
  assert.ok(has('512x512', 'maskable'), '512x512 maskable icon');
  assert.ok(has('192x192', 'monochrome'), '192x192 monochrome icon');
  assert.ok(has('512x512', 'monochrome'), '512x512 monochrome icon');

  const sw = readFileSync('public/sw.js', 'utf8');
  assert.match(sw, /CACHE_VERSION/);
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /caches\.delete/);
  assert.match(sw, /\/api\//);

  const secTxt = readFileSync('public/.well-known/security.txt', 'utf8');
  assert.match(secTxt, /^Contact:\s+https:\/\//m);
  assert.match(secTxt, /^Canonical:\s+https:\/\/parolaolustur\.com\/\.well-known\/security\.txt$/m);
  assert.match(secTxt, /^Expires:\s+\d{4}-\d{2}-\d{2}T/m);
});

test('Data conversion tools handle Turkish chars, emoji, empty strings, invalid inputs, and 50KB payloads', async () => {
  const samples = ['', 'İstanbul şğüöçİ', '🔐🚀🇹🇷', 'A'.repeat(50_000)];
  for (const s of samples) {
    for (const id of ['base64-tool', 'hex-tool', 'url-tool', 'html-entity-tool'] as const) {
      const enc = await executeTool({ id, inputVal: s, secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: 'encode' });
      const dec = await executeTool({ id, inputVal: enc, secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: 'decode' });
      assert.equal(dec, s, `${id} failed roundtrip for length ${s.length}`);
    }
  }
  await assert.rejects(executeTool({ id: 'base64-tool', inputVal: 'not!valid!b64', secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: 'decode' }));
  await assert.rejects(executeTool({ id: 'hex-tool', inputVal: 'xyz', secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: 'decode' }));
  await assert.rejects(executeTool({ id: 'url-tool', inputVal: '%E0%A4%A', secondaryInput: '', tertiaryInput: '', optionNumber: 0, mode: 'decode' }));
});

test('getSecureRandomInt distribution passes uniform Chi-square sanity bound', () => {
  const k = 10;
  const n = 20_000;
  const counts = new Array<number>(k).fill(0);
  for (let i = 0; i < n; i++) counts[getSecureRandomInt(k)]++;
  const expected = n / k;
  const chiSq = counts.reduce((sum, c) => sum + ((c - expected) ** 2) / expected, 0);
  // For df=9, p < 0.0001 threshold is ~33.7; uniform CSPRNG samples comfortably fall well below 40.
  assert.ok(chiSq < 40, `Chi-square unexpectedly high: ${chiSq}`);
});

