import { toolHref } from '@/components/shell/nav-data';
import { Badge,PageHeader,Panel } from '@/components/ui/form';
import { ArrowRight,ChevronRight } from 'lucide-react';
import { categoryText,toolText } from '@/lib/i18n/catalog';
import { localizePath,type Locale } from '@/lib/i18n/routing';
import { UI } from '@/lib/i18n/ui';
import { ALL_TOOLS,type SecurityTool } from '@/lib/tools-registry';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getToolContent } from '@/content/tools';
import { ToolArticle } from './ToolArticle';
import { ToolRunner } from './ToolRunner';

/** `href` values are internal paths; they are localized here. */
export function Breadcrumb({ items, lang }: { items: { href?: string; label: string }[]; lang: Locale }) {
  return (
    <nav aria-label={UI[lang].toolPage.breadcrumb} className="text-[12px] text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li aria-hidden className="text-primary">~</li>
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="size-3.5 text-subtle" aria-hidden />}
            {item.href ? (
              <Link href={localizePath(item.href, lang)} className="transition-colors hover:text-primary">{item.label}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-fg">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RelatedTools({ tool, lang }: { tool: SecurityTool; lang: Locale }) {
  const related = ALL_TOOLS.filter((t) => t.category === tool.category && t.id !== tool.id && t.status === 'available').slice(0, 8);
  if (!related.length) return null;
  return (
    <section aria-labelledby="related" className="space-y-3.5">
      <div className="flex items-baseline gap-2">
        <span aria-hidden className="text-lg font-bold text-primary">##</span>
        <h2 id="related" className="text-lg font-bold tracking-[-0.03em] text-fg">{UI[lang].toolPage.related}</h2>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {related.map((t) => (
          <li key={t.id}>
            <Link
              href={localizePath(toolHref(t), lang)}
              className="term-card group flex h-full items-start gap-3 rounded-sm border border-line bg-surface px-4 py-4 transition-colors hover:border-primary/60"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-fg group-hover:text-primary">{toolText(t, lang).name}</span>
                <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-muted">{toolText(t, lang).description}</span>
              </span>
              <ArrowRight className="mt-0.5 size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Standard tool route: heading, the working tool, then explanatory content and related links. */
export function ToolPage({ tool, lang, children }: { tool: SecurityTool; lang: Locale; children?: ReactNode }) {
  const content = getToolContent(tool.id, lang);
  const text = toolText(tool, lang);
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-4">
        <Breadcrumb lang={lang} items={[{ href: '/araclar', label: UI[lang].common.tools }, { label: categoryText(tool.category, lang).name }]} />
        <PageHeader title={text.name} description={text.description} meta={tool.standard ? <Badge>{tool.standard}</Badge> : undefined} />
      </div>
      <Panel className="overflow-hidden">
        <p aria-hidden className="truncate border-b border-line bg-surface-muted px-5 py-2 text-[11px] text-subtle sm:px-7">
          <span className="text-primary">$</span> parola run {tool.id}
        </p>
        <div className="p-5 sm:p-7">
          <ToolRunner key={tool.id} tool={tool} />
        </div>
      </Panel>
      {children}
      {content && tool.status === 'available' && <ToolArticle content={content} lang={lang} />}
      <RelatedTools tool={tool} lang={lang} />
    </div>
  );
}
