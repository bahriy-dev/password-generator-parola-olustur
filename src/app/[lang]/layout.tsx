import { AppShell } from '@/components/shell/AppShell';
import { I18nProvider } from '@/lib/i18n';
import { ThemeProvider } from '@/lib/theme/theme-context';
import type { Metadata,Viewport } from 'next';
import { headers } from 'next/headers';
import { isLocale,LOCALES } from '@/lib/i18n/routing';
import type { LangParams } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { SITE_NAME,SITE_URL } from '@/lib/site';
import { notFound } from 'next/navigation';
import '../globals.css';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Fallbacks only; every page sets its own title, description, canonical, hreflang and Open Graph via pageMetadata().
export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const { lang } = await params;
  const t = UI[isLocale(lang) ? lang : 'tr'];
  return {
    title: t.pages.home.title,
    description: t.pages.home.description,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    metadataBase: new URL(SITE_URL),
    openGraph: { siteName: SITE_NAME, locale: t.seo.ogLocale, type: 'website' },
    twitter: { card: 'summary_large_image' },
    manifest: '/manifest.webmanifest',
    appleWebApp: { capable: true, statusBarStyle: 'default', title: SITE_NAME },
    // Ownership tokens for Google Search Console (HTML tag method) and Meta Business domain verification.
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.META_DOMAIN_VERIFICATION ? { 'facebook-domain-verification': process.env.META_DOMAIN_VERIFICATION } : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f0e6' },
    { media: '(prefers-color-scheme: dark)', color: '#070907' },
  ],
  width: 'device-width',
  initialScale: 1,
};

// Dark (terminal) is the default theme. The script runs before first paint so light-mode users do not see a dark
// flash; the dark class is also on the server-rendered <html>, so the default needs no script at all.
const themeScript = `try{if(localStorage.getItem('parola_theme')==='light')document.documentElement.classList.remove('dark')}catch(e){}`;

export default async function RootLayout({ children, params }: LangParams & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const nonce=(await headers()).get('x-nonce') ?? undefined;
  return (
    // The pre-paint script below may remove the dark class before hydration.
    <html lang={lang} className="dark" suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body
        className="antialiased"
      >
        <ThemeProvider>
          <I18nProvider lang={lang}>
            <AppShell>{children}</AppShell>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
