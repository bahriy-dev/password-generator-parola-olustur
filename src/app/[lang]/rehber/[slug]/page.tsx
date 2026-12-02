import { BlockView,cardList,Collapsible,Inline,plainText } from '@/components/tools/ToolArticle';
import { PageHeader } from '@/components/ui/form';
import { getGuide,GUIDES } from '@/content/guides';
import { localizePath } from '@/lib/i18n/routing';
import { pageLang } from '@/lib/i18n/server';
import { UI } from '@/lib/i18n/ui';
import { breadcrumbLd,JsonLd,localeUrl,pageMetadata,SITE_NAME } from '@/lib/seo';
import { ArrowRight } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ lang: 'tr', slug: guide.slug }));
}

// Guides are Turkish only; English visitors are sent to the security guide by localizePath.
async function load(params: Props['params']) {
  const lang = await pageLang(params);
  const guide = getGuide((await params).slug);
  if (lang !== 'tr' || !guide) notFound();
  return guide;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await load(params);
  return pageMetadata({ lang: 'tr', title: guide.seoTitle, description: guide.description, path: `/rehber/${guide.slug}`, hreflang: false });
}

const sectionTitle = 'text-lg font-semibold tracking-[-0.01em] text-slate-950 dark:text-white';
const groupTitle = 'text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400';

export default async function GuidePage({ params }: Props) {
  const guide = await load(params);
  const t = UI.tr;
  const path = `/rehber/${guide.slug}`;
  const others = GUIDES.filter((g) => g.slug !== guide.slug);
  const cta = (
    <Link href={localizePath(guide.cta.href, 'tr')} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 dark:text-zinc-950">
      {guide.cta.label} <ArrowRight aria-hidden className="size-4" />
    </Link>
  );
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: t.common.home, path: '/' }, { name: 'Şifre rehberleri', path: '/rehber' }, { name: guide.title, path }], 'tr'),
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.description,
            inLanguage: 'tr',
            url: localeUrl(path, 'tr'),
            mainEntityOfPage: localeUrl(path, 'tr'),
            dateModified: guide.updated,
            author: { '@type': 'Organization', name: SITE_NAME, url: localeUrl('/', 'tr') },
            publisher: { '@type': 'Organization', name: SITE_NAME, url: localeUrl('/', 'tr') },
          },
          { '@type': 'FAQPage', mainEntity: guide.faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: plainText(item.a) } })) },
        ]}
      />
      <article className="mx-auto max-w-3xl space-y-8 text-[15px] leading-[1.7] text-slate-700 dark:text-zinc-300">
        <nav aria-label="Konum" className="text-[13px] text-slate-500 dark:text-zinc-400">
          <Link href="/" className="hover:text-slate-900 dark:hover:text-zinc-100">{t.common.home}</Link>
          <span aria-hidden> / </span>
          <Link href="/rehber" className="hover:text-slate-900 dark:hover:text-zinc-100">Şifre rehberleri</Link>
        </nav>
        <PageHeader
          title={guide.title}
          description={guide.intro}
          meta={<span>Son güncelleme: <time dateTime={guide.updated}>{new Date(guide.updated).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</time></span>}
        />
        <div>{cta}</div>
        {guide.sections.map((section) => (
          <section key={section.title} className="space-y-3.5">
            <h2 className={sectionTitle}>{section.title}</h2>
            {section.blocks.map((block, i) => <BlockView key={i} block={block} lang="tr" />)}
          </section>
        ))}
        <section className="space-y-2.5">
          <h2 className={groupTitle}>Sık sorulan sorular</h2>
          <div className={cardList}>
            {guide.faq.map((item) => (
              <Collapsible key={item.q} title={item.q} headingLevel="h3">
                <p className="text-slate-600 dark:text-zinc-400"><Inline lang="tr" text={item.a} /></p>
              </Collapsible>
            ))}
          </div>
        </section>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <p className="mb-3 font-medium text-slate-900 dark:text-zinc-100">Şifreniz tarayıcınızda üretilir, hiçbir yere gönderilmez.</p>
          {cta}
        </div>
        {guide.sources && guide.sources.length > 0 && (
          <section className="space-y-2">
            <h2 className={groupTitle}>Kaynaklar</h2>
            <ul className="space-y-1 text-sm">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noopener noreferrer" target="_blank" className="text-blue-700 dark:text-blue-400 underline decoration-blue-700/30 underline-offset-[3px] hover:decoration-current">{source.label} <span aria-hidden>↗</span></a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="space-y-2.5 border-t border-slate-200 pt-6 dark:border-zinc-800">
          <h2 className={groupTitle}>Diğer rehberler</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {others.map((g) => (
              <li key={g.slug}>
                <Link href={`/rehber/${g.slug}`} className="block rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:text-zinc-100 dark:hover:border-blue-800 dark:hover:text-blue-300">{g.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
