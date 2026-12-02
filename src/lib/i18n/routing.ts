/**
 * Locale routing. Turkish is served without a prefix (/araclar/x); English lives under /en with English
 * path segments (/en/tools/x). Internally every page sits under app/[lang]/ with the Turkish segment names,
 * and the proxy rewrites public URLs to those internal paths. No imports: the proxy and config read this file.
 */
export const LOCALES = ['tr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'tr';

export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);

/** Internal (Turkish) path segment → English public segment. Segments not listed are the same in both. */
const EN_SEGMENTS: Record<string, string> = {
  araclar: 'tools',
  kategori: 'category',
  'coklu-hash': 'multi-hash',
  'hash-dogrulama': 'verify-hash',
  'hash-tanimlayici': 'identify-hash',
  'toplu-parola': 'bulk-passwords',
  'guvenlik-rehberi': 'security-guide',
  sss: 'faq',
  gizlilik: 'privacy',
};
const TR_SEGMENTS = Object.fromEntries(Object.entries(EN_SEGMENTS).map(([tr, en]) => [en, tr]));

/**
 * Turkish public slugs for tools people search for in Turkish ("güçlü şifre oluşturucu"). Internally a tool is
 * still addressed by its id (/araclar/strong-password-generator); the Turkish site shows the slug, English keeps
 * the id, and the proxy redirects the old Turkish URL (the id) to the slug.
 */
export const TR_TOOL_SLUGS: Record<string, string> = {
  'strong-password-generator': 'guclu-sifre-olusturucu',
  'passphrase-generator': 'akilda-kalici-sifre-olusturucu',
  'pin-generator': 'pin-olusturucu',
  'strength-checker': 'sifre-guvenlik-testi',
  'entropy-calculator': 'sifre-entropi-hesaplama',
  'policy-validator': 'sifre-politikasi-kontrolu',
  'match-checker': 'sifre-eslesme-kontrolu',
  'caesar-cipher': 'sezar-sifreleme',
  'vigenere-cipher': 'vigenere-sifreleme',
};
const TOOL_IDS_BY_TR_SLUG = Object.fromEntries(Object.entries(TR_TOOL_SLUGS).map(([id, slug]) => [slug, id]));

/** Swaps the tool segment of /araclar/<x>; other paths are returned unchanged. */
const mapToolSlug = (path: string, table: Record<string, string>) => {
  const match = /^\/araclar\/([^/]+)$/.exec(path);
  return match && table[match[1]] ? `/araclar/${table[match[1]]}` : path;
};

const mapSegments = (path: string, table: Record<string, string>) =>
  path
    .split('/')
    .map((segment) => table[segment] ?? segment)
    .join('/');

/** Public URL path for an internal (Turkish-segment, unprefixed) path, e.g. ('/araclar/x', 'en') → '/en/tools/x'. */
export function localizePath(path: string, lang: Locale): string {
  if (lang === 'tr') return mapToolSlug(path, TR_TOOL_SLUGS);
  // The /rehber articles are Turkish only; their English counterpart is the security guide.
  if (path === '/rehber' || path.startsWith('/rehber/')) return '/en/security-guide';
  return path === '/' ? '/en' : `/en${mapSegments(path, EN_SEGMENTS)}`;
}

/** Splits a public URL path into its locale and the internal (Turkish-segment) path. */
export function parsePublicPath(pathname: string): { lang: Locale; path: string } {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const rest = pathname.slice(3) || '/';
    return { lang: 'en', path: mapToolSlug(mapSegments(rest, TR_SEGMENTS), TOOL_IDS_BY_TR_SLUG) };
  }
  return { lang: 'tr', path: mapToolSlug(pathname, TOOL_IDS_BY_TR_SLUG) };
}
