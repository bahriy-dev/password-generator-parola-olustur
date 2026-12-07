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
import { ArrowRight, Code2, Cpu, Fingerprint, Hash, KeyRound, Lock, Shield, ShieldCheck, Ticket, Wrench } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import type { ToolCategoryKey } from '@/lib/tools-registry';

const CATEGORY_STYLE: Record<ToolCategoryKey, { icon: typeof KeyRound; badge: string; glow: string }> = {
  password: { icon: KeyRound, badge: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300', glow: 'via-indigo-500/45' },
  kdf: { icon: Shield, badge: 'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300', glow: 'via-violet-500/45' },
  hash: { icon: Hash, badge: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300', glow: 'via-sky-500/45' },
  jwt: { icon: Ticket, badge: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300', glow: 'via-emerald-500/45' },
  crypto: { icon: Lock, badge: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300', glow: 'via-amber-500/45' },
  keys: { icon: Fingerprint, badge: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300', glow: 'via-rose-500/45' },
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
          <header className="mx-auto max-w-3xl space-y-4 pt-2 text-left sm:pt-4 sm:text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3.5 py-1 text-xs font-medium text-muted shadow-[0_1px_2px_rgba(11,15,25,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" aria-hidden />
              <span>Web Crypto CSPRNG · {lang === 'en' ? 'Client-Side · Zero Server Storage' : 'Tarayıcı İçi · Sunucusuz'}</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-fg sm:text-[2.65rem] sm:leading-[1.1]">
              {t.pages.home.heading}
            </h1>
            <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {t.pages.home.lead}
            </p>
          </header>
        }
      />

      <div className="mx-auto max-w-4xl space-y-12">
        {/* Factual technical guarantees strip */}
        <section aria-label={lang === 'en' ? 'Technical highlights' : 'Teknik özellikler'} className="grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: lang === 'en' ? 'Web Crypto CSPRNG' : 'Web Crypto CSPRNG',
              desc: lang === 'en' ? 'Rejection sampling with zero modulo bias.' : 'Modulo sapmasız kriptografik rastgelelik.',
            },
            {
              icon: Cpu,
              title: lang === 'en' ? 'Isolated Web Worker' : 'İzole Web Worker',
              desc: lang === 'en' ? 'Argon2, scrypt & hashes never block the UI.' : 'Argon2, scrypt ve hash işlemleri arayüzü kilitlemez.',
            },
            {
              icon: Code2,
              title: lang === 'en' ? 'Open Source · MIT' : 'Açık Kaynak · MIT',
              desc: lang === 'en' ? 'Self-hosted fonts, verifiable source code.' : 'Kendi barındırılan fontlar, doğrulanabilir kaynak kod.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3 rounded-2xl border border-line/90 bg-surface/80 px-4 py-3.5 backdrop-blur-sm dark:bg-surface/65">
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-muted/80 text-primary-soft-fg">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-fg">{pillar.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </section>

        <section aria-labelledby="tools-overview" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="tools-overview" className="text-lg font-semibold tracking-[-0.02em] text-fg">
              {t.pages.home.suiteTitle}
            </h2>
            <Link
              href={localizePath('/araclar', lang)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-primary-soft-fg shadow-[0_1px_2px_rgba(11,15,25,0.03)] transition-all hover:border-line-strong hover:bg-surface-muted dark:shadow-none"
            >
              <span>{t.pages.home.suiteAllTools}</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const style = CATEGORY_STYLE[cat.key] ?? { icon: Wrench, badge: 'border-primary/20 bg-primary-soft text-primary-soft-fg', glow: 'via-primary/40' };
              const Icon = style.icon;
              return (
                <div
                  key={cat.key}
                  className="vault-card group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong"
                >
                  <div className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${style.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-100`} aria-hidden />
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex size-9 items-center justify-center rounded-xl border ${style.badge}`}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="rounded-full border border-line bg-surface-muted/85 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted">
                        {cat.tools.length}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{cat.label}</h3>
                    <ul className="divide-y divide-line/60 pt-0.5">
                      {cat.tools.slice(0, 3).map((tool) => (
                        <li key={tool.id}>
                          <Link
                            href={localizePath(toolHref(tool), lang)}
                            className="group/link flex items-center justify-between gap-2 py-1.5 text-[13px] text-muted transition-colors hover:text-fg"
                          >
                            <span className="truncate">{toolText(tool, lang).name}</span>
                            <ArrowRight className="size-3 shrink-0 text-primary-soft-fg opacity-0 transition-all group-hover/link:translate-x-0.5 group-hover/link:opacity-100" aria-hidden />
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
