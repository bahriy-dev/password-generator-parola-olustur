'use client';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { ANALYTICS_ENABLED } from '@/lib/analytics';
import { useLocale } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';
import Link from 'next/link';
import { OPEN_CONSENT_EVENT } from './ConsentBanner';
import { hashLinks, infoLinks, primaryLinks } from './nav-data';
import { openReportDialog } from './ReportDialog';

const REPOSITORY = 'https://github.com/bahriy-dev/password-generator-parola-olustur';
const link = 'transition-colors hover:text-primary cursor-pointer';

/** Footer: brand and one-line description, the same link groups as the mobile menu, then a copyright row. */
export function SiteFooter() {
  const { t, href } = useLocale();
  const columns = [
    { title: t.nav.tools, links: primaryLinks(t) },
    { title: t.nav.hashSection, links: hashLinks(t) },
    { title: t.nav.info, links: infoLinks(t) },
  ];
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto max-w-site px-4 sm:px-6">
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link href={href('/')} aria-label={t.shell.homeLabel(SITE_NAME)} className="inline-block">
              <BrandLogo />
            </Link>
            <p className="font-prose max-w-xs text-[13px] leading-relaxed text-muted">{t.pages.home.lead}</p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{column.title}</p>
              <ul className="space-y-2 text-[13px] text-muted">
                {column.links.map((item) => (
                  <li key={item.href}>
                    <Link href={href(item.href)} className={link}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-line py-5 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE_NAME}
          </p>
          <nav aria-label={t.footer.label} className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={() => openReportDialog()} className={link}>
              {t.report.button}
            </button>
            {ANALYTICS_ENABLED && (
              <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={link}>
                {t.footer.cookieSettings}
              </button>
            )}
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={link}>
              GitHub
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
