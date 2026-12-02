import { Generator } from '@/components/generator/Generator';
import { plainText,ToolArticle } from '@/components/tools/ToolArticle';
import { PageHeader } from '@/components/ui/form';
import { GUIDES } from '@/content/guides';
import { HOME_CONTENT } from '@/content/home';
import { pageLang,type LangParams } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { JsonLd,localeUrl,pageMetadata,SITE_NAME,webApplicationLd } from '@/lib/seo';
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
      <Generator heading={<PageHeader title={t.generator.title} />} />
      <div className="mx-auto max-w-4xl">
        <ToolArticle content={HOME_CONTENT[lang]} lang={lang} />
        {lang === 'tr' && (
          <section className="mt-8 space-y-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400">Şifre rehberleri</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/rehber/${guide.slug}`} className="block rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-800 dark:hover:text-blue-300">{guide.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
