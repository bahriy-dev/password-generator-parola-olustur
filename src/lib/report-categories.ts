import type { Locale } from './i18n/routing';

export const REPORT_CATEGORIES = [
  {
    id: 'wrong-output',
    label: { tr: 'Yanlış veya hatalı çıktı', en: 'Wrong or inaccurate output' },
  },
  {
    id: 'tool-error',
    label: { tr: 'Araç çalışmıyor / hata veriyor', en: 'Tool not working or failing' },
  },
  {
    id: 'ui-bug',
    label: { tr: 'Tasarım veya mobil görünüm sorunu', en: 'Design or mobile layout issue' },
  },
  {
    id: 'translation',
    label: { tr: 'Çeviri veya metin hatası', en: 'Translation or wording issue' },
  },
  {
    id: 'performance',
    label: { tr: 'Yavaş çalışma veya donma', en: 'Slow performance or freeze' },
  },
  {
    id: 'suggestion',
    label: { tr: 'Yeni araç veya iyileştirme önerisi', en: 'Tool or feature suggestion' },
  },
  {
    id: 'other',
    label: { tr: 'Diğer', en: 'Other' },
  },
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number]['id'];

export function isReportCategory(value: unknown): value is ReportCategory {
  return typeof value === 'string' && REPORT_CATEGORIES.some((item) => item.id === value);
}

export function getReportCategoryLabel(id: ReportCategory, lang: Locale = 'tr'): string {
  return REPORT_CATEGORIES.find((item) => item.id === id)?.label[lang] ?? id;
}
