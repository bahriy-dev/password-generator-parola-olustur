'use client';

import { Button, Checkbox, Field, Kbd, Notice, OutputBlock, Segmented, Select, TextInput, copyText, panelClass, selectedClass } from '@/components/ui/form';
import { generatePassphrase, generatePin, generateRandomPassword } from '@/lib/crypto';
import { analyzePassword } from '@/lib/entropy';
import { buildSnippet, SNIPPET_LANGUAGES, type SnippetLanguage } from '@/lib/snippets';
import { ENGLISH_WORDS, TURKISH_WORDS, WORDLIST_META } from '@/lib/wordlists';
import type { GenerationMode, PassphraseOptions, PinOptions, RandomPasswordOptions, StrengthLevel } from '@/types/password';
import { BookOpen, Check, ChevronDown, ChevronRight, Copy, Eye, EyeOff, Hash, KeyRound, RotateCw } from 'lucide-react';
import { track } from '@/lib/devcontrol';
import { useLocale } from '@/lib/i18n';
import { localizeMessage } from '@/lib/i18n/messages';
import Link from 'next/link';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

type OutputFormat = 'plain' | 'hex' | 'base64' | 'base64url';

const DEFAULT_RANDOM: RandomPasswordOptions = {
  length: 20, lowercase: true, uppercase: true, numbers: true, symbols: true,
  excludeSimilar: false, noAdjacentDuplicates: false, requireEachCategory: true, customCharset: '', excludedChars: '',
};
const DEFAULT_PASSPHRASE: PassphraseOptions = { wordCount: 5, separator: '-', capitalize: true, addNumber: true, addSymbol: false, language: 'tr' };
const DEFAULT_PIN: PinOptions = { length: 6, allowRepeat: true, allowSequential: false, excludedDigits: '' };

const PRESETS: Record<'env' | 'db' | 'long', { options: Partial<RandomPasswordOptions> }> = {
  env: { options: { length: 32, symbols: false, excludeSimilar: false, noAdjacentDuplicates: false, excludedChars: '' } },
  db: { options: { length: 24, symbols: true, excludeSimilar: true, noAdjacentDuplicates: true, excludedChars: '"\'`@/:\\' } },
  long: { options: { length: 64, symbols: true, excludeSimilar: false, noAdjacentDuplicates: false, excludedChars: '' } },
};

const STRENGTH: Record<StrengthLevel, { text: string; bar: string; filled: number }> = {
  weak: { text: 'text-danger', bar: 'bg-red-600 dark:bg-red-400', filled: 1 },
  medium: { text: 'text-warning', bar: 'bg-amber-500', filled: 2 },
  strong: { text: 'text-success', bar: 'bg-emerald-600 dark:bg-emerald-400 dark:shadow-[0_0_10px_rgba(52,211,153,0.45)]', filled: 3 },
  very_strong: { text: 'text-success', bar: 'bg-emerald-600 dark:bg-emerald-400 dark:shadow-[0_0_12px_rgba(52,211,153,0.55)]', filled: 4 },
};

const MODE_VALUES = ['random', 'passphrase', 'pin'] as const;
const MODE_ICONS: Record<GenerationMode, typeof KeyRound> = {
  random: KeyRound,
  passphrase: BookOpen,
  pin: Hash,
};

function toFormat(raw: string, format: OutputFormat): string {
  if (!raw || format === 'plain') return raw;
  const bytes = new TextEncoder().encode(raw);
  if (format === 'hex') return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const b64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
  return format === 'base64' ? b64 : b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Digits and symbols get a quiet tint so 0/O and l/1 are easier to tell apart when reading aloud. */
function Characters({ value }: { value: string }) {
  return (
    <>
      {Array.from(value).map((char, index) => (
        <span key={index} className={/[0-9]/.test(char) ? 'text-indigo-700 dark:text-indigo-300' : /\p{L}/u.test(char) ? undefined : 'text-amber-700 dark:text-amber-300'}>
          {char}
        </span>
      ))}
    </>
  );
}

function LengthControl({ label, value, min, max, presets, unit, onChange }: { label: string; value: number; min: number; max: number; presets: number[]; unit: string; onChange: (value: number) => void }) {
  const id = useId();
  const unitId = `${id}-unit`;
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));
  // Typed text is kept as a draft so intermediate values ("1" on the way to "12") are not clamped mid-keystroke.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== '' && Number.isFinite(Number(draft))) onChange(clamp(Number(draft)));
    setDraft(null);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-1">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setDraft(null);
                onChange(preset);
              }}
              aria-pressed={value === preset}
              className={`h-9 min-w-9 rounded-xl border px-2.5 text-[13px] tabular-nums cursor-pointer transition-all sm:h-7.5 sm:min-w-8 ${value === preset ? selectedClass : 'border-transparent text-muted hover:bg-surface-muted hover:text-fg'}`}
            >
              {preset}
            </button>
          ))}
          <TextInput
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={draft ?? value}
            onChange={(e) => {
              const next = e.target.value;
              setDraft(next);
              const n = Number(next);
              if (next !== '' && Number.isInteger(n) && n >= min && n <= max) onChange(n);
            }}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
            className="h-9! ml-1 w-16! rounded-lg! px-2! text-right tabular-nums sm:h-7.5!"
            aria-describedby={unitId}
          />
          <span id={unitId} className="text-[13px] text-muted">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          setDraft(null);
          onChange(Number(e.target.value));
        }}
        aria-label={label}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        className="w-full"
      />
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-fg">{title}</legend>
      {children}
    </fieldset>
  );
}

export function Generator({ initialMode = 'random', heading }: { initialMode?: GenerationMode; heading: ReactNode }) {
  const { lang, t, href } = useLocale();
  const g = t.generator;
  const [mode, setMode] = useState<GenerationMode>(initialMode);
  const [randomOptions, setRandomOptions] = useState(DEFAULT_RANDOM);
  const [passphraseOptions, setPassphraseOptions] = useState<PassphraseOptions>({ ...DEFAULT_PASSPHRASE, language: lang });
  const [pinOptions, setPinOptions] = useState(DEFAULT_PIN);
  const [format, setFormat] = useState<OutputFormat>('plain');
  // The value remembers which mode produced it, so a mode switch never pairs the old value with the new mode's analysis.
  const [generated, setGenerated] = useState<{ mode: GenerationMode; value: string }>({ mode: initialMode, value: '' });
  const password = generated.mode === mode ? generated.value : '';
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [snippetLanguage, setSnippetLanguage] = useState<SnippetLanguage>('dotenv');
  const [nonce, setNonce] = useState(0);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const random = (patch: Partial<RandomPasswordOptions>) => setRandomOptions((o) => ({ ...o, ...patch }));
  const passphrase = (patch: Partial<PassphraseOptions>) => setPassphraseOptions((o) => ({ ...o, ...patch }));
  const pin = (patch: Partial<PinOptions>) => setPinOptions((o) => ({ ...o, ...patch }));

  // Regenerate whenever settings change (nonce forces a fresh value with the same settings).
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setError('');
        setGenerated({ mode, value: mode === 'random' ? generateRandomPassword(randomOptions) : mode === 'passphrase' ? generatePassphrase(passphraseOptions) : generatePin(pinOptions) });
      } catch (e) {
        setGenerated({ mode, value: '' });
        setError(e instanceof Error ? localizeMessage(e.message, lang) : g.failed);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [mode, randomOptions, passphraseOptions, pinOptions, nonce, lang, g.failed]);

  const analysis = useMemo(() => analyzePassword(password, mode, { randomOptions, passphraseOptions, pinOptions }), [password, mode, randomOptions, passphraseOptions, pinOptions]);
  const displayed = useMemo(() => toFormat(password, format), [password, format]);
  const strength = STRENGTH[analysis.strengthLevel];

  // Usage analytics: settings only (mode, length, character classes) — never the generated value.
  const settings = useCallback((): Record<string, string | number | boolean> => mode === 'random'
    ? { mode, length: randomOptions.length, upper: randomOptions.uppercase, lower: randomOptions.lowercase, digit: randomOptions.numbers, symbol: randomOptions.symbols }
    : { mode }, [mode, randomOptions]);
  // One event once the settings rest, not one per slider step. A value generated before consent (e.g. on page
  // load) is reported right before it is copied, so the generate → copy funnel stays complete.
  const reported = useRef('');
  const reportGenerated = useCallback(() => {
    if (!password || reported.current === password) return;
    reported.current = password;
    track('password_generated', settings());
  }, [password, settings]);
  useEffect(() => {
    if (!password) return;
    const timer = setTimeout(() => { if (window.dca) reportGenerated(); }, 1500);
    return () => clearTimeout(timer);
  }, [password, reportGenerated]);

  const regenerate = useCallback(() => setNonce((n) => n + 1), []);
  const copy = useCallback(async () => {
    if (!displayed) return;
    reportGenerated();
    track('password_copy_clicked', { mode });
    if (await copyText(displayed)) {
      track('password_copied', { mode });
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } else track('ui_error', { code: 'copy_failed' });
  }, [displayed, mode, reportGenerated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
        target.isContentEditable ||
        document.querySelector('[role="dialog"][aria-modal="true"]') ||
        Boolean(target.closest('[role="dialog"]'))
      ) {
        return;
      }
      if (e.key === 'r' || e.key === 'R') regenerate();
      else if (e.key === 'c' || e.key === 'C') copy();
      else if (e.key === 'h' || e.key === 'H') setVisible((v) => !v);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [regenerate, copy]);

  const byteLength = new TextEncoder().encode(displayed).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-6">
        {heading}
        <div className="flex justify-start sm:justify-center">
          <Segmented
            label={g.modeLabel}
            value={mode}
            options={MODE_VALUES.map((value) => {
              const Icon = MODE_ICONS[value];
              return {
                value,
                label: (
                  <>
                    <Icon className="size-3.5 shrink-0 opacity-75" aria-hidden />
                    <span>{g.modes[value]}</span>
                  </>
                ),
              };
            })}
            onChange={setMode}
          />
        </div>
      </div>

      {/* 1. Hardware Vault Output Stage */}
      <section aria-label={g.output} className="vault-shell">
        <div className="overflow-hidden rounded-[calc(1.75rem-1px)] bg-surface">
          {/* Instrument Bezel Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 bg-surface-muted/40 px-5 py-2.5 text-[11px] font-medium text-muted sm:px-6">
            <span className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.1em]">
              <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" aria-hidden />
              <span>CSPRNG · {g.modes[mode]}</span>
            </span>
            <span className="hidden items-center gap-3 sm:flex" aria-hidden>
              <span className="flex items-center gap-1.5"><Kbd>R</Kbd> {g.keys.r}</span>
              <span className="flex items-center gap-1.5"><Kbd>C</Kbd> {g.keys.c}</span>
              <span className="flex items-center gap-1.5"><Kbd>H</Kbd> {g.keys.h}</span>
            </span>
          </div>

          {/* Recessed Secret Chamber */}
          <div className="p-4 sm:p-6">
            <div className="vault-chamber flex flex-col gap-4 rounded-2xl border border-line/90 p-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
              <output
                aria-live="polite"
                aria-label={g.outputLabel}
                className="min-h-11 min-w-0 flex-1 select-all break-all font-mono text-[1.45rem] font-medium leading-[1.35] tracking-[0.03em] text-fg sm:text-[1.9rem]"
              >
                {!displayed ? <span className="text-base text-subtle">—</span> : visible ? format === 'plain' ? <Characters value={displayed} /> : displayed : <span aria-label={g.hidden}>{'•'.repeat(Math.min(displayed.length, 40))}</span>}
              </output>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="secondary" onClick={() => setVisible((v) => !v)} aria-label={visible ? t.common.hide : t.common.show} title={`${visible ? t.common.hide : t.common.show} (H)`} className="w-10 px-0!">
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
                <Button variant="secondary" onClick={regenerate} title={g.regenerateTitle} className="group/regen">
                  <RotateCw className="size-4 transition-transform duration-300 group-active/regen:rotate-90" aria-hidden />
                  <span>{g.regenerate}</span>
                </Button>
                <Button
                  variant="primary"
                  onClick={copy}
                  disabled={!displayed}
                  title={g.copyTitle}
                  className={copied ? 'from-emerald-600! to-emerald-700!' : ''}
                >
                  {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  <span aria-live="polite">{copied ? t.common.copied : t.common.copy}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Telemetry Deck */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-line/80 bg-surface-muted/45 px-5 py-3 text-[13px] text-muted sm:px-6">
            <span className="flex items-center gap-2.5">
              <span className="flex gap-1" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1.5 w-6 rounded-full transition-all ${password && i <= strength.filled ? strength.bar : 'bg-line-strong'}`} />
                ))}
              </span>
              <span className={`font-semibold ${password ? strength.text : ''}`}>{password ? g.strength[analysis.strengthLevel] : '—'}</span>
            </span>
            <span className="hidden h-3.5 w-px bg-line sm:inline-block" aria-hidden />
            <span title={g.entropyTitle} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
              <span className="tabular-nums font-semibold text-fg">{analysis.entropyBits}</span>
              <span>{g.entropy}</span>
            </span>
            {analysis.searchSpaceText && analysis.searchSpaceText !== '0' && (
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-xs text-muted md:inline-flex">
                <span className="text-fg">{analysis.searchSpaceText}</span>
              </span>
            )}
            <span className="ml-auto text-xs sm:text-[13px]">
              <span className="tabular-nums font-medium text-fg">{Array.from(displayed).length}</span> {g.characters} · {byteLength} {t.common.bytes}
            </span>
            {mode === 'passphrase' && (
              <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
                {g.wordList(passphraseOptions.language === 'en' ? ENGLISH_WORDS.length : TURKISH_WORDS.length)}
              </span>
            )}
          </div>

          {error && (
            <div className="border-t border-line bg-surface p-4 sm:px-6">
              <Notice tone="error">{error}</Notice>
            </div>
          )}
        </div>
      </section>

      {/* 2. Configuration Deck */}
      <section aria-label={g.settings} className={`${panelClass} p-5 sm:p-7`}>
        {mode === 'random' && (
          <div className="space-y-6">
            <LengthControl label={g.length} unit={g.unitChars} value={randomOptions.length} min={4} max={128} presets={[12, 16, 20, 32, 64]} onChange={(length) => random({ length })} />
            <Group title={g.charGroup}>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className={`relative rounded-2xl border px-3.5 py-3.5 transition-all ${randomOptions.uppercase ? 'border-primary/45 bg-primary-soft/50 shadow-[0_2px_10px_-4px_rgba(67,56,202,0.2)]' : 'border-line bg-surface-muted/35 hover:border-line-strong'}`}>
                  <span aria-hidden className="pointer-events-none absolute right-3 top-3 rounded-md border border-line/80 bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted">AZ</span>
                  <Checkbox label={g.upper} hint="A–Z" checked={randomOptions.uppercase} onChange={(uppercase) => random({ uppercase })} />
                </div>
                <div className={`relative rounded-2xl border px-3.5 py-3.5 transition-all ${randomOptions.lowercase ? 'border-primary/45 bg-primary-soft/50 shadow-[0_2px_10px_-4px_rgba(67,56,202,0.2)]' : 'border-line bg-surface-muted/35 hover:border-line-strong'}`}>
                  <span aria-hidden className="pointer-events-none absolute right-3 top-3 rounded-md border border-line/80 bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted">az</span>
                  <Checkbox label={g.lower} hint="a–z" checked={randomOptions.lowercase} onChange={(lowercase) => random({ lowercase })} />
                </div>
                <div className={`relative rounded-2xl border px-3.5 py-3.5 transition-all ${randomOptions.numbers ? 'border-primary/45 bg-primary-soft/50 shadow-[0_2px_10px_-4px_rgba(67,56,202,0.2)]' : 'border-line bg-surface-muted/35 hover:border-line-strong'}`}>
                  <span aria-hidden className="pointer-events-none absolute right-3 top-3 rounded-md border border-line/80 bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted">09</span>
                  <Checkbox label={g.digits} hint="0–9" checked={randomOptions.numbers} onChange={(numbers) => random({ numbers })} />
                </div>
                <div className={`relative rounded-2xl border px-3.5 py-3.5 transition-all ${randomOptions.symbols ? 'border-primary/45 bg-primary-soft/50 shadow-[0_2px_10px_-4px_rgba(67,56,202,0.2)]' : 'border-line bg-surface-muted/35 hover:border-line-strong'}`}>
                  <span aria-hidden className="pointer-events-none absolute right-3 top-3 rounded-md border border-line/80 bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted">#!</span>
                  <Checkbox label={g.symbols} hint="!@#$%^&*…" checked={randomOptions.symbols} onChange={(symbols) => random({ symbols })} />
                </div>
              </div>
            </Group>
            <details className="group border-t border-line pt-4">
              <summary className="flex cursor-pointer select-none list-none items-center gap-1.5 text-sm font-medium text-fg [&::-webkit-details-marker]:hidden">
                <ChevronRight className="size-4 text-muted transition-transform group-open:rotate-90" aria-hidden />
                {g.advanced}
              </summary>
              <div className="mt-4 grid gap-5 lg:grid-cols-2">
                <div className="space-y-3">
                  <Checkbox label={g.requireEach} checked={randomOptions.requireEachCategory} onChange={(requireEachCategory) => random({ requireEachCategory })} />
                  <Checkbox label={g.excludeSimilar} hint="i l 1 L o 0 O" checked={randomOptions.excludeSimilar} onChange={(excludeSimilar) => random({ excludeSimilar })} />
                  <Checkbox label={g.noAdjacent} checked={randomOptions.noAdjacentDuplicates} onChange={(noAdjacentDuplicates) => random({ noAdjacentDuplicates })} />
                </div>
                <div className="space-y-4">
                  <Field label={g.excluded} htmlFor="excluded-chars" hint={g.excludedHint}>
                    <TextInput id="excluded-chars" mono value={randomOptions.excludedChars} onChange={(e) => random({ excludedChars: e.target.value })} placeholder={g.optionalPlaceholder} autoComplete="off" spellCheck={false} />
                  </Field>
                  <Field label={g.customCharset} htmlFor="custom-charset" hint={g.customCharsetHint}>
                    <TextInput id="custom-charset" mono value={randomOptions.customCharset} onChange={(e) => random({ customCharset: e.target.value })} placeholder={g.customCharsetPlaceholder} autoComplete="off" spellCheck={false} />
                  </Field>
                  <Field label={g.preset} htmlFor="preset">
                    <Select id="preset" value="" onChange={(e) => e.target.value && random({ ...DEFAULT_RANDOM, ...PRESETS[e.target.value as keyof typeof PRESETS].options })}>
                      <option value="">{g.presetChoose}</option>
                      {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((key) => (
                        <option key={key} value={key}>{g.presets[key]}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </div>
            </details>
          </div>
        )}

        {mode === 'passphrase' && (
          <div className="space-y-6">
            <LengthControl label={g.wordCount} unit={g.unitWords} value={passphraseOptions.wordCount} min={3} max={10} presets={[4, 5, 6, 8]} onChange={(wordCount) => passphrase({ wordCount })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label={g.wordListLabel}
                htmlFor="wordlist"
                hint={
                  <>
                    {g.wordListSource}{' '}
                    <a
                      href={WORDLIST_META[passphraseOptions.language].sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary-soft-fg underline underline-offset-2"
                    >
                      {WORDLIST_META[passphraseOptions.language].name} ({WORDLIST_META[passphraseOptions.language].license})
                    </a>
                  </>
                }
              >
                <Select id="wordlist" value={passphraseOptions.language} onChange={(e) => passphrase({ language: e.target.value as 'tr' | 'en' })}>
                  <option value="tr">{g.turkishList(TURKISH_WORDS.length)}</option>
                  <option value="en">{g.englishList(ENGLISH_WORDS.length)}</option>
                </Select>
              </Field>
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-fg">{g.separator}</span>
                <Segmented
                  label={g.separator}
                  value={passphraseOptions.separator}
                  onChange={(separator) => passphrase({ separator })}
                  options={[
                    { value: '-', label: <span className="font-mono">-</span> },
                    { value: '.', label: <span className="font-mono">.</span> },
                    { value: '_', label: <span className="font-mono">_</span> },
                    { value: ' ', label: g.space },
                  ]}
                />
              </div>
            </div>
            <Group title={g.extras}>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className={`rounded-2xl border px-3.5 py-3 transition-colors ${passphraseOptions.capitalize ? 'border-primary/40 bg-primary-soft/45' : 'border-line bg-surface-muted/40 hover:border-line-strong'}`}>
                  <Checkbox label={g.capitalize} checked={passphraseOptions.capitalize} onChange={(capitalize) => passphrase({ capitalize })} />
                </div>
                <div className={`rounded-2xl border px-3.5 py-3 transition-colors ${passphraseOptions.addNumber ? 'border-primary/40 bg-primary-soft/45' : 'border-line bg-surface-muted/40 hover:border-line-strong'}`}>
                  <Checkbox label={g.addNumber} hint="100–999" checked={passphraseOptions.addNumber} onChange={(addNumber) => passphrase({ addNumber })} />
                </div>
                <div className={`rounded-2xl border px-3.5 py-3 transition-colors ${passphraseOptions.addSymbol ? 'border-primary/40 bg-primary-soft/45' : 'border-line bg-surface-muted/40 hover:border-line-strong'}`}>
                  <Checkbox label={g.addSymbol} hint="!@#$%&*" checked={passphraseOptions.addSymbol} onChange={(addSymbol) => passphrase({ addSymbol })} />
                </div>
              </div>
            </Group>
          </div>
        )}

        {mode === 'pin' && (
          <div className="space-y-6">
            <LengthControl label={g.pinLength} unit={g.unitDigits} value={pinOptions.length} min={4} max={32} presets={[4, 6, 8, 12]} onChange={(length) => pin({ length })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-3">
                <Checkbox label={g.allowRepeat} hint={g.allowRepeatHint} checked={pinOptions.allowRepeat} onChange={(allowRepeat) => pin({ allowRepeat })} />
                <Checkbox label={g.allowSequential} hint={g.allowSequentialHint} checked={pinOptions.allowSequential} onChange={(allowSequential) => pin({ allowSequential })} />
              </div>
              <Field label={g.excludedDigits} htmlFor="excluded-digits">
                <TextInput id="excluded-digits" mono inputMode="numeric" value={pinOptions.excludedDigits} onChange={(e) => pin({ excludedDigits: e.target.value.replace(/\D/g, '') })} placeholder={g.optionalPlaceholder} autoComplete="off" />
              </Field>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-4">
          <div className="flex items-center gap-2">
            <label htmlFor="output-format" className="text-sm text-muted">{g.outputFormat}</label>
            <Select id="output-format" value={format} onChange={(e) => setFormat(e.target.value as OutputFormat)} className="w-auto!">
              {(Object.keys(g.formats) as OutputFormat[]).map((value) => (
                <option key={value} value={value}>{g.formats[value]}</option>
              ))}
            </Select>
          </div>
          <Link href={href('/toplu-parola')} className="text-sm font-medium text-primary-soft-fg hover:underline underline-offset-4">
            {g.bulkLink}
          </Link>
        </div>
      </section>

      <details className={`group ${panelClass} px-5 py-3.5 sm:px-6`}>
        <summary className="flex cursor-pointer select-none list-none items-center justify-between text-sm font-medium text-fg [&::-webkit-details-marker]:hidden">
          {g.codeTitle}
          <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-3.5 space-y-3 pb-1">
          <Segmented size="sm" label={g.codeLanguage} value={snippetLanguage} options={SNIPPET_LANGUAGES} onChange={setSnippetLanguage} />
          <OutputBlock label={g.code} value={password ? buildSnippet(snippetLanguage, password, lang) : ''} rows={3} />
          <p className="text-[13px] text-muted">{g.codeNote}</p>
        </div>
      </details>
    </div>
  );
}
