'use client';

import { Button,CopyButton,Notice } from '@/components/ui/form';
import { track } from '@/lib/devcontrol';
import { useLocale } from '@/lib/i18n';
import { parsePublicPath } from '@/lib/i18n/routing';
import { REPORT_CATEGORIES,type ReportCategory } from '@/lib/report-categories';
import { CheckCircle2,Flag,X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCallback,useEffect,useId,useRef,useState,type FormEvent } from 'react';

export const OPEN_REPORT_EVENT = 'parola-report-open';

export function openReportDialog(detail?: { toolId?: string }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_REPORT_EVENT, { detail }));
}

function inferToolId(pathname: string): string | undefined {
  const { path } = parsePublicPath(pathname);
  const toolMatch = path.match(/^\/araclar\/([a-z0-9-]+)$/i);
  if (toolMatch) return toolMatch[1];
  const hashMatch = path.match(/^\/hash\/([a-z0-9-]+)$/i);
  if (hashMatch) return `hash:${hashMatch[1]}`;
  return undefined;
}

export function ReportDialog() {
  const { lang, t } = useLocale();
  const r = t.report;
  const pathname = usePathname() || '/';
  const titleId = useId();
  const descId = useId();
  const noteId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [explicitToolId, setExplicitToolId] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<ReportCategory>('wrong-output');
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ id: string; duplicate: boolean } | null>(null);

  const toolId = explicitToolId ?? inferToolId(pathname);

  const resetAndClose = useCallback(() => {
    setOpen(false);
    setExplicitToolId(undefined);
    setCategory('wrong-output');
    setNote('');
    setWebsite('');
    setError('');
    setResult(null);
  }, []);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const custom = e as CustomEvent<{ toolId?: string } | undefined>;
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setExplicitToolId(custom.detail?.toolId);
      setError('');
      setResult(null);
      setOpen(true);
    };
    window.addEventListener(OPEN_REPORT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_REPORT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetAndClose();
      }
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = setTimeout(() => closeButtonRef.current?.focus(), 0);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      returnFocus.current?.focus();
    };
  }, [open, resetAndClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          pagePath: pathname,
          ...(toolId ? { toolId } : {}),
          locale: lang,
          note: note.trim() || undefined,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        duplicate?: boolean;
        error?: string;
      };
      if (!res.ok || !data.id) {
        throw new Error(data.error || r.sendFailed);
      }
      setResult({ id: data.id, duplicate: Boolean(data.duplicate) });
      track('error_report_submitted', { category, page: pathname, lang });
    } catch (err) {
      setError(err instanceof Error ? err.message : r.sendFailed);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm dark:bg-black/70"
        aria-hidden
        onClick={resetAndClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="vault-card relative w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-surface/95 p-5 backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 sm:p-6"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={resetAndClose}
          aria-label={r.close}
          className="absolute right-3.5 top-3.5 inline-flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-fg cursor-pointer"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3 pr-9">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-fg">
            <Flag className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 space-y-1">
            <h2 id={titleId} className="text-base font-semibold text-fg">
              {r.title}
            </h2>
            <p id={descId} className="text-[13px] leading-relaxed text-muted">
              {r.description}
            </p>
          </div>
        </div>

        {result ? (
          <div className="mt-5 space-y-4 rounded-xl border border-line bg-surface-muted/50 p-5 text-center" role="status">
            <div className="mx-auto inline-flex size-10 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-5" aria-hidden />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-fg">{r.successTitle}</p>
              <p className="text-[13px] text-muted">
                {result.duplicate ? r.duplicateNote : r.successNote}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3 py-2">
              <span className="text-xs text-muted">{r.trackingCode}:</span>
              <code className="font-mono text-sm font-semibold text-fg">{result.id}</code>
              <CopyButton value={result.id} size="sm" />
            </div>
            <Button variant="primary" className="w-full" onClick={resetAndClose}>
              {r.close}
            </Button>
          </div>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={(e) => void submit(e)}>
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-muted/60 px-3 py-2 text-xs text-muted">
              <span className="font-medium text-fg">{r.pageLabel}:</span>
              <code className="truncate font-mono text-fg">{pathname}</code>
              {toolId && (
                <span className="ml-auto rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
                  {toolId}
                </span>
              )}
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-fg">{r.categoryLegend}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {REPORT_CATEGORIES.map((item) => {
                  const selected = category === item.id;
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] transition-colors ${
                        selected
                          ? 'border-primary/40 bg-primary-soft font-medium text-primary-soft-fg'
                          : 'border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-muted/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report-category"
                        value={item.id}
                        checked={selected}
                        onChange={() => setCategory(item.id)}
                        className="size-4 shrink-0 accent-blue-600 cursor-pointer"
                      />
                      <span className="leading-snug">{item.label[lang]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={noteId} className="text-sm font-medium text-fg">
                  {r.noteLabel}
                </label>
                <span className="text-xs tabular-nums text-subtle">{note.length}/500</span>
              </div>
              <textarea
                id={noteId}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder={r.notePlaceholder}
                className="w-full resize-y rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle transition-[border-color,box-shadow] hover:border-subtle focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              />
              <p className="text-xs text-muted">{r.privacyHint}</p>
            </div>

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
            />

            {error && <Notice tone="error">{error}</Notice>}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Button variant="secondary" onClick={resetAndClose}>
                {r.cancel}
              </Button>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? r.submitting : r.submit}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
