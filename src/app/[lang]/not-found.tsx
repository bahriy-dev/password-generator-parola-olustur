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
      <p className="text-sm font-medium text-subtle">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-fg">{t.notFound.title}</h1>
      <p className="text-[15px] text-muted">{t.notFound.text}</p>
      <div className="flex flex-wrap gap-2 pt-2">
        <Link href={href('/')} className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover">{t.notFound.generator}</Link>
        <Link href={href('/araclar')} className="inline-flex h-10 items-center rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-muted">{t.notFound.allTools}</Link>
      </div>
    </div>
  );
}
