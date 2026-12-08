'use client';

import { useLocale } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';
import Link from 'next/link';

// Rendered inside the [lang] root layout, so the locale (and with it every string) comes from the URL.
export default function NotFound() {
  const { t, href } = useLocale();
  return (
    <div className="mx-auto max-w-4xl space-y-4 py-12">
      <title>{`${t.notFound.metaTitle} | ${SITE_NAME}`}</title>
      <meta name="robots" content="noindex, follow" />
      <p className="text-[12px] text-subtle">
        <span aria-hidden className="text-primary">$ </span>cd {'<'}path{'>'}{' '}
        <span className="text-danger">→ 404</span>
      </p>
      <h1 className="text-2xl font-bold tracking-[-0.04em] text-fg">
        {t.notFound.title}
        <span aria-hidden className="term-cursor" />
      </h1>
      <p className="text-[15px] text-muted">{t.notFound.text}</p>
      <div className="flex flex-wrap gap-2 pt-2">
        <Link href={href('/')} className="inline-flex h-10 items-center rounded-sm border border-primary bg-primary px-4 text-[13px] font-semibold text-primary-fg transition-colors hover:bg-primary-hover">{t.notFound.generator}</Link>
        <Link href={href('/araclar')} className="inline-flex h-10 items-center rounded-sm border border-line-strong px-4 text-[13px] font-medium text-fg transition-colors hover:border-primary hover:text-primary">{t.notFound.allTools}</Link>
      </div>
    </div>
  );
}
