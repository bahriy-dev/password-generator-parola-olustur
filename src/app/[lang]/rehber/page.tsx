import { PageHeader } from '@/components/ui/form';
import { GUIDES } from '@/content/guides';
import { pageLang,type LangParams } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { breadcrumbLd,JsonLd,localeUrl,pageMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return [{ lang: 'tr' }];
}

const DESCRIPTION = 'Güçlü şifre nasıl oluşturulur, e-Devlet ve Wi-Fi şifresi nasıl olmalı, banka PIN’i nasıl seçilir? Şifre güvenliği üzerine sade ve kaynaklı Türkçe rehberler.';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  if ((await pageLang(params)) !== 'tr') notFound();
  return pageMetadata({ lang: 'tr', title: 'Şifre Rehberleri – Güçlü Şifre, e-Devlet, Wi-Fi ve PIN', description: DESCRIPTION, path: '/rehber', hreflang: false });
}

export default async function GuidesIndex({ params }: LangParams) {
  if ((await pageLang(params)) !== 'tr') notFound();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: UI.tr.common.home, path: '/' }, { name: 'Şifre rehberleri', path: '/rehber' }], 'tr'),
          { '@type': 'ItemList', itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: localeUrl(`/rehber/${g.slug}`, 'tr'), name: g.title })) },
        ]}
      />
      <div className="mx-auto max-w-3xl space-y-8">
        <PageHeader title="Şifre rehberleri" description={DESCRIPTION} />
        <ul className="grid gap-3">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link href={`/rehber/${g.slug}`} className="block rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-blue-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-800">
                <h2 className="text-[15px] font-semibold text-slate-950 dark:text-white">{g.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">{g.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
