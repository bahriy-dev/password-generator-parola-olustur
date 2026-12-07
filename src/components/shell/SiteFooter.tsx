'use client';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { ANALYTICS_ENABLED } from '@/lib/analytics';
import { useLocale } from '@/lib/i18n';
import { SITE_NAME } from '@/lib/site';
import { Flag } from 'lucide-react';
import Link from 'next/link';
import { OPEN_CONSENT_EVENT } from './ConsentBanner';
import { openReportDialog } from './ReportDialog';

const REPOSITORY = 'https://github.com/bahriy-dev/password-generator-parola-olustur';
const link = 'transition-colors hover:text-fg';

/** Architectural footer with brand mark and essential links. */
export function SiteFooter() {
  const { t, href } = useLocale();
  return (
    <footer className="mt-20 border-t border-line/80 bg-surface/65 backdrop-blur-sm">
      <div className="mx-auto flex max-w-site flex-col gap-4 px-4 py-7 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo />
          <span className="hidden h-3.5 w-px bg-line sm:inline-block" aria-hidden />
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE_NAME}
          </p>
        </div>
        <nav aria-label={t.footer.label} className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href={href('/araclar')} className={link}>{t.nav.tools}</Link>
          <Link href={href('/hash')} className={link}>{t.common.hash}</Link>
          <Link href={href('/gizlilik')} className={link}>{t.nav.privacy}</Link>
          <button
            type="button"
            onClick={() => openReportDialog()}
            className={`${link} inline-flex items-center gap-1.5 cursor-pointer`}
          >
            <Flag className="size-3.5" aria-hidden />
            <span>{t.report.button}</span>
          </button>
          {ANALYTICS_ENABLED && (
            <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={`${link} cursor-pointer`}>
              {t.footer.cookieSettings}
            </button>
          )}
          <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={link}>
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
