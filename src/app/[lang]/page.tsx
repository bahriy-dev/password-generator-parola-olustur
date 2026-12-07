import { Generator } from '@/components/generator/Generator';
import { navCategories, toolHref } from '@/components/shell/nav-data';
import { plainText, ToolArticle } from '@/components/tools/ToolArticle';
import { Notice, PageHeader } from '@/components/ui/form';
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

const CATEGORY_ICONS: Record<ToolCategoryKey, typeof KeyRound> = {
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
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-medium text-muted shadow-[0_1px_2px_rgba(11,15,25,0.03)] dark:shadow-none">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
              <span>Web Crypto CSPRNG · {lang === 'en' ? 'Client-Side Vault' : 'Tarayıcı İçi'}</span>
            </div>
            <PageHeader title={t.pages.home.heading} description={t.pages.home.lead} />
          </div>
        }
      />

      <div className="mx-auto max-w-4xl space-y-12">
        <section aria-labelledby="tools-overview" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="tools-overview" className="text-lg font-semibold tracking-[-0.02em] text-fg">
              {t.pages.home.suiteTitle}
            </h2>
            <Link
              href={localizePath('/araclar', lang)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-primary-soft-fg transition-all hover:border-line-strong hover:bg-surface-muted"
            >
              <span>{t.pages.home.suiteAllTools}</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.key] ?? Wrench;
              return (
                <div
                  key={cat.key}
                  className="vault-card group flex flex-col justify-between rounded-3xl border border-line bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-line-strong"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex size-9 items-center justify-center rounded-xl border border-primary/15 bg-primary-soft text-primary-soft-fg">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="rounded-full border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted">
                        {cat.tools.length}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{cat.label}</h3>
                    <ul className="space-y-1.5 pt-0.5">
                      {cat.tools.slice(0, 3).map((tool) => (
                        <li key={tool.id}>
                          <Link
                            href={localizePath(toolHref(tool), lang)}
                            className="group/link flex items-center justify-between gap-2 rounded-lg py-0.5 text-[13px] text-muted transition-colors hover:text-primary-soft-fg"
                          >
                            <span className="truncate">{toolText(tool, lang).name}</span>
                            <ArrowRight className="size-3 shrink-0 opacity-0 transition-all group-hover/link:translate-x-0.5 group-hover/link:opacity-100" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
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
