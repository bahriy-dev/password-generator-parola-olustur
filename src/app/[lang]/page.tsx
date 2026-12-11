import { Generator } from '@/components/generator/Generator';
import { navCategories, toolHref } from '@/components/shell/nav-data';
import { plainText, ToolArticle } from '@/components/tools/ToolArticle';
import { Notice } from '@/components/ui/form';
import { HOME_CONTENT } from '@/content/home';
import { toolText } from '@/lib/i18n/catalog';
import { localizePath } from '@/lib/i18n/routing';
import { pageLang, type LangParams } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { JsonLd, localeUrl, pageMetadata, SITE_NAME, webApplicationLd } from '@/lib/seo';
import { ArrowRight, Fingerprint, Hash, KeyRound, Lock, Shield, Ticket, Wrench } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import type { ToolCategoryKey } from '@/lib/tools-registry';

const CATEGORY_ICON: Record<ToolCategoryKey, typeof KeyRound> = {
  password: KeyRound,
  kdf: Shield,
  hash: Hash,
  jwt: Ticket,
  crypto: Lock,
  keys: Fingerprint,
};

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await pageLang(params);
  const page = UI[lang].pages.home;
  return pageMetadata({ lang, title: page.title, description: page.description, path: '/' });
}

export default async function Home({ params }: LangParams) {
  const lang = await pageLang(params);
  const t = UI[lang];
  const categories = navCategories(lang);
  // The questions are shown on the page (ToolArticle); the same text is marked up as FAQPage for search engines.
  const faq = HOME_CONTENT[lang].faq ?? [];
  const [heroName, heroTagline] = t.pages.home.heading.split(' — ');

  return (
    <div className="space-y-12">
      <JsonLd
        data={[
          { '@type': 'WebSite', name: SITE_NAME, url: localeUrl('/', lang), inLanguage: lang },
          webApplicationLd({ lang, name: t.pages.home.appName, description: t.pages.home.appDescription, path: '/' }),
          ...(faq.length ? [{ '@type': 'FAQPage', mainEntity: faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: plainText(item.a) } })) }] : []),
        ]}
      />
      <Generator
        heading={
          <header className="pb-2 pt-4 sm:pb-4 sm:pt-12">
            {/*
              The heading string is "Name — Tagline". The two halves are set on separate lines with different
              weights; the separator stays in the DOM (visually hidden) so the h1 text is unchanged.
            */}
            <div className="flex items-start gap-3 sm:gap-4">
              <span aria-hidden className="term-glow mt-[0.06em] shrink-0 text-[2.25rem] font-bold leading-none text-primary sm:text-[3.5rem]">&gt;</span>
              <h1 className="min-w-0">
                <span className="block text-[2.25rem] font-bold leading-none tracking-[-0.06em] text-fg sm:text-[3.5rem]">
                  {heroName}
                </span>
                {heroTagline && (
                  <>
                    <span className="sr-only"> — </span>
                    <span className="mt-3 block text-[1.05rem] font-medium leading-snug tracking-[-0.03em] text-primary-soft-fg sm:mt-4 sm:text-[1.5rem]">
                      {heroTagline}
                      <span aria-hidden className="term-cursor" />
                    </span>
                  </>
                )}
              </h1>
            </div>
            <p className="font-prose mt-6 max-w-xl border-l-2 border-primary/50 pl-4 text-[15px] leading-relaxed text-muted sm:mt-8 sm:text-[17px]">
              {t.pages.home.lead}
            </p>
          </header>
        }
      />

      <div className="mx-auto max-w-4xl space-y-12">
        <section aria-labelledby="tools-overview" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span aria-hidden className="text-lg font-bold text-primary">##</span>
              <h2 id="tools-overview" className="text-lg font-bold tracking-[-0.03em] text-fg">{t.pages.home.suiteTitle}</h2>
            </div>
            <Link
              href={localizePath('/araclar', lang)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3 py-1.5 text-[12px] font-medium text-primary-soft-fg transition-colors hover:border-primary hover:bg-primary-soft"
            >
              <span>{t.pages.home.suiteAllTools}</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICON[cat.key] ?? Wrench;
              const shown = cat.tools.slice(0, 3);
              return (
                <div
                  key={cat.key}
                  className="term-card group flex flex-col rounded-sm border border-line bg-surface p-5 transition-colors hover:border-primary/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                      <h3 className="truncate text-[14px] font-semibold text-fg">{cat.label}</h3>
                      <span aria-hidden className="text-subtle">/</span>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-subtle">
                      {cat.tools.length}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-0.5">
                    {shown.map((tool, index) => (
                      <li key={tool.id}>
                        <Link
                          href={localizePath(toolHref(tool), lang)}
                          className="group/link flex items-center gap-2 py-1 text-[12px] text-muted transition-colors hover:text-primary"
                        >
                          <span aria-hidden className="text-line-strong group-hover/link:text-primary">{index === shown.length - 1 ? '└─' : '├─'}</span>
                          <span className="truncate">{toolText(tool, lang).name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <Notice role="status">{t.pages.home.suiteNote}</Notice>
        </section>

        <ToolArticle content={HOME_CONTENT[lang]} lang={lang} />
      </div>
    </div>
  );
}
