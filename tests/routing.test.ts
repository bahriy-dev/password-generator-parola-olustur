import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localizePath,parsePublicPath,TR_TOOL_SLUGS } from '../src/lib/i18n/routing';

test('Turkish tool pages use Turkish slugs; English keeps the tool id', () => {
  assert.equal(localizePath('/araclar/strong-password-generator', 'tr'), '/araclar/guclu-sifre-olusturucu');
  assert.equal(localizePath('/araclar/strong-password-generator', 'en'), '/en/tools/strong-password-generator');
  assert.equal(localizePath('/araclar/uuid-generator', 'tr'), '/araclar/uuid-generator');
  assert.equal(localizePath('/araclar', 'tr'), '/araclar');
});

test('public Turkish slugs resolve to the internal tool id, in both languages', () => {
  for (const [id, slug] of Object.entries(TR_TOOL_SLUGS)) {
    assert.deepEqual(parsePublicPath(`/araclar/${slug}`), { lang: 'tr', path: `/araclar/${id}` });
    assert.deepEqual(parsePublicPath(`/en/tools/${slug}`), { lang: 'en', path: `/araclar/${id}` });
    // The old Turkish URL (the id) parses to the same page, so the proxy can redirect it to the slug.
    assert.equal(localizePath(parsePublicPath(`/araclar/${id}`).path, 'tr'), `/araclar/${slug}`);
  }
});

test('slugs are unique and URL-safe', () => {
  const slugs = Object.values(TR_TOOL_SLUGS);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
});

test('Turkish-only guides send English visitors to the security guide', () => {
  assert.equal(localizePath('/rehber', 'tr'), '/rehber');
  assert.equal(localizePath('/rehber/wifi-sifresi-olusturma', 'en'), '/en/security-guide');
});
