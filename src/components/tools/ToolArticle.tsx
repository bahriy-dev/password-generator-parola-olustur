import { CopyButton } from '@/components/ui/form';
import type { Block, ToolContent } from '@/content/tools/types';
import { localizePath, type Locale } from '@/lib/i18n/routing';
import { UI } from '@/lib/i18n/ui';
import { ChevronDown, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Stable, URL-safe anchor for a Turkish heading ("Hangi türü seçmeli?" → "hangi-turu-secmeli"). */
const slugify = (text: string) =>
  text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c] ?? c)
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * One collapsible card per topic, closed by default so the page stays calm; the text is still in the HTML for
 * readers and search engines. The id lets a #fragment link point at a section (browsers open it on navigation).
 */
export function Collapsible({ title, children, headingLevel = 'h2' }: { title: string; children: ReactNode; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <details id={slugify(title)} className="group/item scroll-mt-20">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-surface-muted/60 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="flex items-baseline gap-2">
          <span aria-hidden className="font-mono text-[14px] text-primary">›</span>
          <Heading className="font-mono text-[14px] font-semibold leading-snug text-fg">{title}</Heading>
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-subtle transition-transform group-open/item:rotate-180 group-open/item:text-primary" />
      </summary>
      <div className="space-y-3.5 px-4 pb-5 pt-0.5 sm:px-5">{children}</div>
    </details>
  );
}

export const cardList = 'term-card divide-y divide-line overflow-hidden rounded-sm border border-line bg-surface';
const groupTitle = "font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle";

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** Renders `code`, **bold** and [label](/path) links (internal paths, localized); everything else stays plain text. */
function Inline({ text, lang }: { text: string; lang: Locale }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(text.slice(last, index));
    const token = match[0];
    if (token.startsWith('**')) {
      parts.push(<strong key={index} className="font-semibold text-fg">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      parts.push(<code key={index} className="rounded-sm border border-line bg-bg px-[0.3em] py-px font-mono text-[0.85em] text-primary-soft-fg">{token.slice(1, -1)}</code>);
    } else {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!;
      const cls = 'font-medium text-primary-soft-fg underline decoration-primary/30 underline-offset-[3px] hover:decoration-current';
      parts.push(href.startsWith('/') ? <Link key={index} href={localizePath(href, lang)} className={cls}>{label}</Link> : <a key={index} href={href} className={cls} rel="noopener noreferrer" target="_blank">{label}</a>);
    }
    last = index + token.length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

function BlockView({ block, lang }: { block: Block; lang: Locale }) {
  if (typeof block === 'string') return <p><Inline lang={lang} text={block} /></p>;
  if ('list' in block)
    return <ul className="space-y-1.5 pl-5 marker:text-primary list-disc">{block.list.map((item) => <li key={item} className="pl-1"><Inline lang={lang} text={item} /></li>)}</ul>;
  if ('steps' in block)
    return <ol className="space-y-1.5 pl-5 marker:font-mono marker:font-medium marker:text-primary list-decimal">{block.steps.map((item) => <li key={item} className="pl-1"><Inline lang={lang} text={item} /></li>)}</ol>;
  if ('note' in block)
    return (
      <p className="flex gap-2.5 rounded-sm border border-l-2 border-warning/40 border-l-warning bg-warning-soft px-3.5 py-2.5 text-[14px] text-warning">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
        <span><Inline lang={lang} text={block.note} /></span>
      </p>
    );
  if ('code' in block)
    return (
      <figure className="space-y-1.5">
        <div className="group/code relative">
          <pre tabIndex={0} className="overflow-x-auto rounded-sm border border-[#2c382b] bg-[#070907] px-4 py-3.5 pr-24 font-mono text-[13px] leading-relaxed text-[#d9e6d5] dark:border-line"><code>{block.code}</code></pre>
          <div className="absolute right-2 top-2 opacity-90">
            <CopyButton value={block.code} className="h-7! border-white/10! bg-white/10! text-white! shadow-none! hover:bg-white/20!" />
          </div>
        </div>
        {block.caption && <figcaption className="text-[13px] text-muted"><Inline lang={lang} text={block.caption} /></figcaption>}
      </figure>
    );
  return (
    <div tabIndex={0} className="overflow-x-auto rounded-sm border border-line bg-surface">
      <table className="w-full min-w-[28rem] border-collapse text-sm">
        <thead className="bg-surface-muted font-mono">
          <tr className="border-b border-line text-left">
            {block.table.head.map((cell) => <th key={cell} scope="col" className="px-3.5 py-2.5 text-[13px] font-semibold text-fg">{cell}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {block.table.rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, i) => <td key={i} className="px-3.5 py-2.5 align-top"><Inline lang={lang} text={cell} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Explanatory content that follows the tool: collapsible topics, FAQ and references. */
export function ToolArticle({ content, lang }: { content: ToolContent; lang: Locale }) {
  const t = UI[lang].toolPage;
  return (
    <article className="font-prose space-y-6 pt-2 text-[15px] leading-[1.7] text-muted">
      <section className="space-y-2.5">
        <h2 className={groupTitle}>{t.guide}</h2>
        <div className={cardList}>
          {content.sections.map((section) => (
            <Collapsible key={section.title} title={section.title} headingLevel="h3">
              {section.blocks.map((block, i) => <BlockView key={i} block={block} lang={lang} />)}
            </Collapsible>
          ))}
        </div>
      </section>
      {content.faq && content.faq.length > 0 && (
        <section className="space-y-2.5">
          <h2 className={groupTitle}>{t.faq}</h2>
          <div className={cardList}>
            {content.faq.map((item) => (
              <Collapsible key={item.q} title={item.q} headingLevel="h3">
                <p className="text-muted"><Inline lang={lang} text={item.a} /></p>
              </Collapsible>
            ))}
          </div>
        </section>
      )}
      {content.sources && content.sources.length > 0 && (
        <section className="space-y-2">
          <h2 className={groupTitle}>{t.sources}</h2>
          <ul className="space-y-1 text-sm">
            {content.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} rel="noopener noreferrer" target="_blank" className="font-medium text-primary-soft-fg underline decoration-primary/30 underline-offset-[3px] hover:decoration-current">{source.label} <span aria-hidden>↗</span></a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/** Plain-text FAQ answers for FAQPage JSON-LD (inline markup stripped). */
export const plainText = (text: string) => text.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
