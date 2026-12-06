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
import { ArrowRight } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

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
      <Generator heading={<PageHeader title={t.pages.home.heading} description={t.pages.home.lead} />} />

      <div className="mx-auto max-w-4xl space-y-10">
        <section aria-labelledby="tools-overview" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="tools-overview" className="text-lg font-semibold tracking-[-0.015em] text-fg">
              {t.pages.home.suiteTitle}
            </h2>
            <Link
              href={localizePath('/araclar', lang)}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary-soft-fg hover:underline underline-offset-4"
            >
              <span>{t.pages.home.suiteAllTools}</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.key}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none"
              >
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-fg">{cat.label}</h3>
                  <ul className="space-y-1 pt-1">
                    {cat.tools.slice(0, 3).map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={localizePath(toolHref(tool), lang)}
                          className="block truncate text-[13px] text-muted transition-colors hover:text-primary-soft-fg hover:underline underline-offset-2"
                        >
                          {toolText(tool, lang).name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <Notice role="status">{t.pages.home.suiteNote}</Notice>
        </section>

        <ToolArticle content={HOME_CONTENT[lang]} lang={lang} />
      </div>
    </div>
  );
}
