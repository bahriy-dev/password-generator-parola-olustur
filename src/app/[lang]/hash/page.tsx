import { MasterHashTool } from '@/components/hash/MasterHashTool';
import { PageHeader,Panel } from '@/components/ui/form';
import { HASH_ALGORITHMS,HASH_CATEGORIES } from '@/lib/hash/registry';
import { hashCategoryName } from '@/lib/i18n/hash-text';
import { localizePath } from '@/lib/i18n/routing';
import { pageLang,type LangParams } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { breadcrumbLd,JsonLd,pageMetadata,webApplicationLd } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await pageLang(params);
  const page = UI[lang].pages.hash;
  return pageMetadata({ lang, title: page.title, description: page.description, path: '/hash' });
}

export default async function HashHubPage({ params }: LangParams) {
  const lang = await pageLang(params);
  const t = UI[lang];
  const page = t.pages.hash;
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <JsonLd
        data={[
          breadcrumbLd([{ name: t.common.home, path: '/' }, { name: t.common.hash, path: '/hash' }], lang),
          webApplicationLd({ lang, name: page.heading, description: page.description, path: '/hash', category: 'DeveloperApplication' }),
        ]}
      />
      <PageHeader title={page.heading} description={page.lead} />
      <Panel className="p-5 sm:p-7">
        <MasterHashTool />
      </Panel>
      <section aria-labelledby="algorithms" className="space-y-4">
        <div className="flex items-baseline gap-2">
          <span aria-hidden className="text-lg font-bold text-primary">##</span>
          <h2 id="algorithms" className="text-lg font-bold tracking-[-0.03em] text-fg">{t.hashPage.algorithms}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {HASH_CATEGORIES.filter((c) => c.count > 0).map((category) => (
            <div key={category.key} className="term-card space-y-3 rounded-sm border border-line bg-surface p-5">
              <h3 className="text-sm font-semibold">
                <Link href={localizePath(`/hash/kategori/${category.slug}`, lang)} className="text-fg hover:text-primary hover:underline underline-offset-4">{hashCategoryName(category.key, lang)}</Link>
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {HASH_ALGORITHMS.filter((a) => a.category === category.key).map((a) => (
                  <li key={a.slug}>
                    <Link href={localizePath(`/hash/${a.slug}`, lang)} className="inline-flex rounded-sm border border-line bg-bg px-3 py-1 text-[12px] text-muted transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-soft-fg">
                      {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
