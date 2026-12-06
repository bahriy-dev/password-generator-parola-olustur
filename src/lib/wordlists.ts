import { EFF_LARGE_SHA256, EFF_LARGE_WORDLIST } from './wordlists/eff-large';
import { TURKISH_WORDLIST } from './wordlists/tr-words';

export { EFF_LARGE_SHA256 };
export const TURKISH_WORDS: readonly string[] = TURKISH_WORDLIST;
export const ENGLISH_WORDS: readonly string[] = EFF_LARGE_WORDLIST;

export interface WordlistMeta {
  name: string;
  count: number;
  license: string;
  sourceLabel: string;
  sourceUrl: string;
  sha256?: string;
}

export const WORDLIST_META: Record<'tr' | 'en', WordlistMeta> = {
  en: {
    name: 'EFF Long Wordlist',
    count: ENGLISH_WORDS.length,
    license: 'CC BY 3.0',
    sourceLabel: 'eff.org/dice',
    sourceUrl: 'https://www.eff.org/dice',
    sha256: EFF_LARGE_SHA256,
  },
  tr: {
    name: 'Parola Oluştur Türkçe Kelime Listesi',
    count: TURKISH_WORDS.length,
    license: 'MIT',
    sourceLabel: 'GitHub',
    sourceUrl: 'https://github.com/bahriy-dev/password-generator-parola-olustur/blob/main/src/lib/wordlists/tr-words.ts',
  },
};
