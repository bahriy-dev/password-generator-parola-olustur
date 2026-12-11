'use client';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { ANALYTICS_ENABLED } from '@/lib/analytics';
import { useLocale } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { OPEN_CONSENT_EVENT } from './ConsentBanner';
import { hashLinks, infoLinks, primaryLinks } from './nav-data';
import { openReportDialog } from './ReportDialog';

const REPOSITORY = 'https://github.com/bahriy-dev/password-generator-parola-olustur';
const link = 'transition-colors hover:text-primary cursor-pointer';

/**
 * Footer: brand and one-line description, the same link groups as the mobile menu, then a copyright row.
 * On phones each link group is a collapsed accordion; from the sm breakpoint up the groups are always open.
 */
export function SiteFooter() {
  const { t, href } = useLocale();
  const [open, setOpen] = useState<string | null>(null);
  const columns = [
    { title: t.nav.tools, links: primaryLinks(t) },
    { title: t.nav.hashSection, links: hashLinks(t) },
    { title: t.nav.info, links: infoLinks(t) },
  ];
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto max-w-site px-4 sm:px-6">
        <div className="grid py-8 sm:grid-cols-2 sm:gap-8 sm:py-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-3 pb-6 sm:col-span-2 sm:pb-0 lg:col-span-1">
            <Link href={href('/')} aria-label={t.shell.homeLabel(SITE_NAME)} className="inline-block">
              <BrandLogo />
            </Link>
            <p className="font-prose max-w-xs text-[13px] leading-relaxed text-muted">{t.pages.home.lead}</p>
          </div>
          {columns.map((column, index) => {
            const expanded = open === column.title;
            const listId = `footer-links-${index}`;
            return (
            <nav key={column.title} aria-label={column.title} className="border-t border-line sm:space-y-3 sm:border-t-0">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => setOpen(expanded ? null : column.title)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle sm:hidden"
              >
                {column.title}
                <ChevronDown aria-hidden className={`size-4 transition-transform ${expanded ? 'rotate-180 text-primary' : ''}`} />
              </button>
              <p className="hidden text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle sm:block">{column.title}</p>
              <ul id={listId} className={`${expanded ? 'block' : 'hidden'} space-y-1 pb-4 text-[13px] text-muted sm:block sm:space-y-2 sm:pb-0`}>
                {column.links.map((item) => (
                  <li key={item.href}>
                    <Link href={href(item.href)} className={`${link} block py-1.5 sm:inline sm:py-0`}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            );
          })}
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
