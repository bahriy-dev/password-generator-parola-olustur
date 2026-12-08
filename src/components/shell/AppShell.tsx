'use client';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { useLocale } from '@/lib/i18n';
import { LOCALES, localizePath, parsePublicPath } from '@/lib/i18n/routing';
import { useTheme } from '@/lib/theme/theme-context';
import { SITE_NAME } from '@/lib/site';
import { Flag, Menu, Moon, Search, Sun, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CommandPalette, OPEN_SEARCH_EVENT } from './CommandPalette';
import { ConsentBanner } from './ConsentBanner';
import { hashLinks, infoLinks, primaryLinks } from './nav-data';
import { PwaRegistrar } from './PwaRegistrar';
import { openReportDialog, ReportDialog } from './ReportDialog';
import { SiteFooter } from './SiteFooter';

const iconButton =
  'size-9 items-center justify-center rounded-sm border border-line text-muted hover:border-primary hover:text-primary transition-colors cursor-pointer';

const LANGUAGE_NAMES = { tr: 'Türkçe', en: 'English' } as const;

/** Links to the same page in the other language (both URLs exist, so this is plain navigation). */
function LanguageSwitch() {
  const { lang, t } = useLocale();
  const { path } = parsePublicPath(usePathname());
  return (
    <nav aria-label={t.shell.language} className="flex h-9 items-center rounded-sm border border-line text-xs font-medium">
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={localizePath(path, locale)}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === lang ? 'true' : undefined}
          className={`flex h-full items-center px-2.5 uppercase transition-colors ${locale === lang ? 'bg-primary text-primary-fg' : 'text-muted hover:text-primary'}`}
        >
          {locale}
          {/* The accessible name starts with the visible code (WCAG 2.5.3), then spells out the language. */}
          <span className="sr-only normal-case">{` – ${LANGUAGE_NAMES[locale]}`}</span>
        </Link>
      ))}
    </nav>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLocale();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggleTheme} aria-label={dark ? t.shell.toLight : t.shell.toDark} title={dark ? t.shell.lightTheme : t.shell.darkTheme} className={`${iconButton} inline-flex`}>
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

/** Opens the search palette (it listens for this event and for ⌘K / Ctrl+K). */
const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lang, t, href } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  // Focus goes back to the button that opened the menu once it closes.
  const menuTrigger = useRef<HTMLElement | null>(null);

  // Close the mobile menu on navigation; Escape and a click outside also close it.
  useEffect(() => {
    const timer = setTimeout(() => setMenuOpen(false), 0);
    return () => clearTimeout(timer);
  }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      menuTrigger.current?.focus();
    };
  }, [menuOpen]);

  const menuSections = [
    { links: primaryLinks(t) },
    { title: t.nav.hashSection, links: hashLinks(t) },
    { title: t.nav.info, links: infoLinks(t) },
  ];

  const desktopNav = [
    { path: '/araclar', label: t.nav.tools },
    { path: '/hash', label: t.common.hash },
    { path: '/toplu-parola', label: t.nav.bulk },
  ];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-bg text-fg">
      <div aria-hidden className="term-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[40rem]" />
      <div aria-hidden className="term-scanlines pointer-events-none fixed inset-0 z-[60]" />
      {/* While the menu is open the rest of the page is inert, so focus and screen readers stay in the dialog. */}
      <a href="#icerik" inert={menuOpen} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:border focus:border-primary focus:bg-surface focus:px-3.5 focus:py-2 focus:text-sm">
        {t.shell.skip}
      </a>

      <header inert={menuOpen} className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-[var(--header-h)] max-w-site items-center gap-3 px-4 sm:px-6">
          <Link href={href('/')} className="shrink-0" aria-label={t.shell.homeLabel(SITE_NAME)}>
            <BrandLogo />
          </Link>

          <nav aria-label={t.shell.menu} className="ml-auto hidden items-center gap-3 md:flex">
            <div className="flex items-center">
              {desktopNav.map((item) => {
                const target = href(item.path);
                const active = pathname === target || (item.path !== '/' && pathname.startsWith(`${target}/`));
                return (
                  <Link
                    key={item.path}
                    href={target}
                    aria-current={active ? 'page' : undefined}
                    className="group/nav px-3 py-1.5 text-[13px] font-medium text-muted transition-colors hover:text-primary aria-[current=page]:text-primary"
                  >
                    <span aria-hidden className="text-subtle group-hover/nav:text-primary group-aria-[current=page]/nav:text-primary">./</span>
                    {item.label.toLocaleLowerCase(lang)}
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={openSearch}
              className="flex h-9 w-48 cursor-pointer items-center gap-2 rounded-sm border border-line bg-surface px-3 text-[13px] text-subtle transition-colors hover:border-primary hover:text-fg lg:w-56"
            >
              <span aria-hidden className="text-primary">$</span>
              <span className="flex-1 truncate text-left">{t.search.open}</span>
              <kbd className="border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted">⌘K</kbd>
            </button>
          </nav>

          <div className="ml-auto flex items-center gap-1.5 md:ml-1">
            <button type="button" onClick={openSearch} aria-label={t.shell.searchTools} className={`${iconButton} inline-flex md:hidden`}>
              <Search className="size-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => openReportDialog()}
              aria-label={t.report.button}
              title={t.report.button}
              className="hidden h-9 items-center gap-1.5 rounded-sm border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-warning hover:text-warning sm:inline-flex cursor-pointer"
            >
              <Flag className="size-3.5" aria-hidden />
              <span className="hidden lg:inline">{t.report.button}</span>
            </button>
            <span className="hidden sm:block">
              <LanguageSwitch />
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={(e) => {
                menuTrigger.current = e.currentTarget;
                setMenuOpen(true);
              }}
              aria-label={t.shell.openMenu}
              aria-expanded={menuOpen}
              className={`${iconButton} inline-flex md:hidden`}
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <main id="icerik" inert={menuOpen} className="relative z-10 w-full flex-1 px-4 py-7 sm:px-6 lg:py-12">
        {children}
      </main>
      <div inert={menuOpen} className="relative z-10">
        <SiteFooter />
      </div>
      <ConsentBanner />
      <CommandPalette />
      <ReportDialog />
      <PwaRegistrar />

      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={t.shell.menu}>
          <div className="absolute inset-0 bg-black/55 dark:bg-black/75" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-80 max-w-[86vw] flex-col border-l border-primary/40 bg-bg">
            <div className="flex h-[var(--header-h)] items-center justify-between border-b border-line px-4">
              <LanguageSwitch />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label={t.shell.closeMenu} className={`${iconButton} inline-flex`} autoFocus>
                <X className="size-5" />
              </button>
            </div>
            <nav aria-label={t.shell.menu} className="flex-1 overflow-y-auto px-3 py-2">
              {menuSections.map((section, index) => (
                <div key={index} className="py-2">
                  {section.title && <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle"><span aria-hidden># </span>{section.title}</p>}
                  {section.links.map((link) => (
                    <Link
                      key={link.href}
                      href={href(link.href)}
                      onClick={() => setMenuOpen(false)}
                      aria-current={pathname === href(link.href) ? 'page' : undefined}
                      className="group/link flex min-h-11 items-center gap-2 px-3 text-[14px] text-fg transition-colors hover:bg-surface-muted hover:text-primary aria-[current=page]:bg-primary-soft aria-[current=page]:font-medium aria-[current=page]:text-primary-soft-fg"
                    >
                      <span aria-hidden className="w-3 text-primary opacity-0 group-hover/link:opacity-100 group-aria-[current=page]/link:opacity-100">&gt;</span>
                      {link.label}
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
            <div className="border-t border-line p-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openReportDialog();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-line px-3 text-sm font-medium text-fg transition-colors hover:border-warning hover:text-warning cursor-pointer"
              >
                <Flag className="size-4 text-warning" aria-hidden />
                <span>{t.report.button}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
