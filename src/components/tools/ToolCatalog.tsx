'use client';
import { navCategories,searchTools,toolHref } from '@/components/shell/nav-data';
import { useLocale } from '@/lib/i18n';
import { toolText } from '@/lib/i18n/catalog';
import { radioGroupKeyDown,selectedClass } from '@/components/ui/form';
import Link from 'next/link';
import { useMemo,useState } from 'react';

/** Search-first tool directory: filter by text or category, grouped list of name + one-line description. */
export function ToolCatalog() {
  const { lang, t, href } = useLocale();
  const [query, setQuery] = useState('');
  const categories = useMemo(() => navCategories(lang), [lang]);
  const [category, setCategory] = useState<string>('all');
  const matches = useMemo(() => (query.trim() ? new Set(searchTools(query, lang).map((tool) => tool.id)) : null), [query, lang]);

  const groups = categories.filter((c) => category === 'all' || c.key === category)
    .map((c) => ({ ...c, tools: c.tools.filter((tool) => !matches || matches.has(tool.id)) }))
    .filter((c) => c.tools.length > 0);
  const filters = [{ key: 'all', label: t.catalog.all }, ...categories];
  const total = groups.reduce((sum, g) => sum + g.tools.length, 0);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" aria-hidden>$</span>
          <input
            type="search"
            aria-label={t.catalog.searchLabel}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className="h-11 w-full rounded-sm border border-line-strong bg-bg pl-8 pr-4 text-base text-fg caret-primary sm:text-sm placeholder:text-subtle transition-[border-color,box-shadow] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        {/* Always one horizontally scrollable row, so the filters never take two lines; the right edge fades out to hint at more. */}
        <div
          role="radiogroup"
          aria-label={t.catalog.category}
          onKeyDown={(e) => radioGroupKeyDown(e, filters.map((c) => c.key), category, setCategory)}
          className="-mx-4 flex snap-x gap-1.5 overflow-x-auto scroll-px-4 px-4 pb-1.5 [scrollbar-width:thin] [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] sm:mx-0 sm:scroll-px-0 sm:px-0"
        >
          {filters.map((c) => (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={category === c.key}
              tabIndex={category === c.key ? 0 : -1}
              onClick={() => setCategory(c.key)}
              className={`shrink-0 snap-start whitespace-nowrap rounded-sm border px-3 py-1.5 text-[13px] cursor-pointer transition-all ${
                category === c.key
                  ? selectedClass
                  : 'border-line bg-surface text-muted hover:border-primary hover:text-primary'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-muted" aria-live="polite">{t.catalog.count(total)}</p>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted">{t.catalog.empty}</p>
      ) : (
        groups.map((group) => (
          <section key={group.key} aria-labelledby={`cat-${group.key}`} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-baseline">
                <span aria-hidden className="text-[13px] font-semibold text-primary">./</span>
                <h2 id={`cat-${group.key}`} className="text-[13px] font-semibold text-fg">{group.label}</h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-subtle">{group.tools.length}</span>
            </div>
            <ul className="term-card divide-y divide-line overflow-hidden rounded-sm border border-line bg-surface">
              {group.tools.map((tool) => (
                <li key={tool.id}>
                  <Link href={href(toolHref(tool))} className="group flex flex-col gap-0.5 border-l-2 border-transparent px-5 py-3.5 transition-colors hover:border-primary hover:bg-primary-soft sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="shrink-0 text-[13px] font-medium text-fg transition-colors group-hover:text-primary-soft-fg sm:w-72">{toolText(tool, lang).name}</span>
                    <span className="font-prose min-w-0 text-[13px] text-muted">{toolText(tool, lang).description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
