'use client';

import { useLocale } from '@/lib/i18n';
import { AlertTriangle, Check, CheckCircle2, Copy, Info, XCircle } from 'lucide-react';
import { useAdoptPreHydrationValue, useHydrated } from '@/lib/hydration';
import { cloneElement, forwardRef, isValidElement, useEffect, useId, useImperativeHandle, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

// Shared form vocabulary: every tool composes these so spacing, focus, and typography stay consistent.

const control =
  'w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-sm text-fg shadow-[inset_0_1px_2px_rgba(11,15,25,0.03)] placeholder:text-subtle transition-[border-color,box-shadow,background-color] hover:border-subtle focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none disabled:opacity-60';

export const controlClass = control;

/** Selected state for toggle chips (presets, filters). */
export const selectedClass = 'border-primary/40 bg-primary-soft text-primary-soft-fg font-medium shadow-[0_1px_2px_rgba(67,56,202,0.08)]';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-b from-primary to-primary-hover text-primary-fg shadow-[0_1px_2px_rgba(67,56,202,0.4),0_6px_18px_-6px_rgba(79,70,229,0.55),inset_0_1px_0_rgba(255,255,255,0.24)] hover:brightness-110 hover:shadow-[0_2px_4px_rgba(67,56,202,0.45),0_10px_24px_-6px_rgba(79,70,229,0.65),inset_0_1px_0_rgba(255,255,255,0.28)]',
  secondary: 'border border-line-strong bg-surface text-fg shadow-[0_1px_2px_rgba(11,15,25,0.05)] hover:border-subtle hover:bg-surface-muted/85 dark:bg-surface-muted/65 dark:hover:bg-surface-muted dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
  ghost: 'text-muted hover:bg-surface-muted hover:text-fg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md' }>(
  function Button({ variant = 'secondary', size = 'md', className = '', type = 'button', disabled, ...props }, ref) {
    // Before hydration a submit button would post the form natively and reload the page, losing what was typed.
    const hydrated = useHydrated();
    const sizing = size === 'sm' ? 'h-8 px-2.5 text-[13px] gap-1.5 rounded-lg' : 'h-10 px-4 text-sm gap-2 rounded-xl';
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || (type === 'submit' && !hydrated)}
        className={`inline-flex shrink-0 items-center justify-center font-medium transition-[color,background-color,border-color,transform] active:translate-y-px cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 ${sizing} ${buttonVariants[variant]} ${className}`}
        {...props}
      />
    );
  },
);

/** Label + control + hint/error, with the hint or error tied to the control via aria-describedby. */
export function Field({ label, hint, error, children, htmlFor, className = '' }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; children: ReactNode; htmlFor?: string; className?: string }) {
  const describedBy = htmlFor && (error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined);
  const controlNode =
    describedBy && isValidElement<{ 'aria-describedby'?: string }>(children)
      ? cloneElement(children, { 'aria-describedby': [children.props['aria-describedby'], describedBy].filter(Boolean).join(' ') })
      : children;
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {controlNode}
      {error ? (
        <p role="alert" id={htmlFor ? `${htmlFor}-error` : undefined} className="text-[13px] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="text-[13px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }>(
  function TextInput({ className = '', mono, ...props }, ref) {
    const inner = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inner.current!, []);
    useAdoptPreHydrationValue(inner);
    return <input ref={inner} className={`${control} h-10 ${mono ? 'font-mono' : ''} ${className}`} {...props} />;
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }>(
  function TextArea({ className = '', mono, rows = 4, ...props }, ref) {
    const inner = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(ref, () => inner.current!, []);
    useAdoptPreHydrationValue(inner);
    return <textarea ref={inner} rows={rows} className={`${control} resize-y leading-relaxed ${mono ? 'font-mono' : ''} ${className}`} {...props} />;
  },
);

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${control} h-10 pr-8 cursor-pointer ${className}`} {...props} />;
}

export function Checkbox({ label, hint, checked, onChange, disabled }: { label: ReactNode; hint?: ReactNode; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start gap-2.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 rounded border-line-strong accent-indigo-600 dark:accent-indigo-500 cursor-pointer sm:size-4"
      />
      <label htmlFor={id} className="cursor-pointer select-none text-sm leading-snug text-fg">
        {label}
        {hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}
      </label>
    </div>
  );
}

/**
 * Keyboard model for a role="radiogroup" of buttons: arrows/Home/End move focus and selection together,
 * and only the checked radio is in the tab order (WAI-ARIA radio group pattern).
 */
export function radioGroupKeyDown<T>(e: KeyboardEvent<HTMLElement>, values: readonly T[], value: T, onChange: (value: T) => void) {
  const index = values.indexOf(value);
  const next =
    e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (index + 1) % values.length
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (index - 1 + values.length) % values.length
        : e.key === 'Home' ? 0
          : e.key === 'End' ? values.length - 1
            : -1;
  if (next < 0) return;
  e.preventDefault();
  onChange(values[next]);
  e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
}

/** Single-choice switcher used for modes (tabs) and small option sets. */
export function Segmented<T extends string>({ value, options, onChange, label, size = 'md' }: { value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (value: T) => void; label: string; size?: 'sm' | 'md' }) {
  const values = options.map((o) => o.value);
  const focusable = values.includes(value) ? value : values[0];
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={(e) => radioGroupKeyDown(e, values, value, onChange)} className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-line bg-surface-muted/85 p-1 shadow-[inset_0_1px_2px_rgba(11,15,25,0.05)] dark:bg-surface-muted/75 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={option.value === focusable ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl font-medium transition-all cursor-pointer ${size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-sm'} ${active
                ? 'bg-surface text-fg shadow-[0_1px_3px_rgba(11,15,25,0.1),0_4px_12px_-4px_rgba(11,15,25,0.12)] dark:bg-[#1a2234] dark:text-white dark:ring-1 dark:ring-white/12 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'text-muted hover:text-fg'
              }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function CopyButton({ value, label, size = 'sm', variant = 'secondary', className = '' }: { value: string; label?: string; size?: 'sm' | 'md'; variant?: ButtonVariant; className?: string }) {
  const { t } = useLocale();
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <Button
      size={size}
      variant={variant}
      className={className}
      disabled={!value}
      onClick={async () => {
        const ok = await copyText(value);
        setState(ok ? 'done' : 'failed');
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setState('idle'), 1600);
      }}
    >
      {state === 'done' ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      <span aria-live="polite">{state === 'done' ? t.common.copied : state === 'failed' ? t.common.copyFailed : label ?? t.common.copy}</span>
    </Button>
  );
}

/** Read-only result: selectable monospace text that wraps instead of overflowing. */
export function OutputBlock({ label, value, rows, actions }: { label: string; value: string; rows?: number; actions?: ReactNode }) {
  const id = useId();
  const lineCount = rows ?? Math.min(12, Math.max(2, value.split('\n').length + Math.floor(value.length / 90)));
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-muted/50 px-4 py-2">
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          {actions}
          <CopyButton value={value} />
        </div>
      </div>
      <textarea
        id={id}
        readOnly
        rows={lineCount}
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full resize-y bg-bg/75 px-4 py-3 font-mono text-[13px] leading-relaxed text-fg break-all focus:outline-none dark:bg-black/35"
      />
    </div>
  );
}

const NOTICE_TONES = {
  info: { box: 'border-line bg-surface-muted/60 text-fg', icon: Info, iconClass: 'text-muted' },
  warning: { box: 'border-amber-300/70 dark:border-amber-800/60 bg-warning-soft text-warning', icon: AlertTriangle, iconClass: 'text-warning' },
  error: { box: 'border-red-300/70 dark:border-red-800/60 bg-danger-soft text-danger', icon: XCircle, iconClass: 'text-danger' },
  success: { box: 'border-emerald-300/70 dark:border-emerald-800/60 bg-success-soft text-success', icon: CheckCircle2, iconClass: 'text-success' },
};

export function Notice({ tone = 'info', children, role }: { tone?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode; role?: 'status' | 'alert' }) {
  const { box, icon: Icon, iconClass } = NOTICE_TONES[tone];
  return (
    <div role={role ?? (tone === 'error' ? 'alert' : undefined)} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${box}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${iconClass}`} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Keyboard key hint, e.g. <Kbd>R</Kbd>. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line-strong bg-surface px-1.5 font-sans text-[11px] font-medium text-muted shadow-[0_1px_0_rgba(15,23,42,0.06)]">
      {children}
    </kbd>
  );
}

/** Page-level heading block shared by every route: one H1, optional lead paragraph and meta row. */
export function PageHeader({ title, description, meta }: { title: ReactNode; description?: ReactNode; meta?: ReactNode }) {
  return (
    <header className="space-y-2.5">
      <h1 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-[2rem] sm:leading-[1.15]">{title}</h1>
      {description && <p className="max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>}
      {meta && <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[13px] text-muted">{meta}</div>}
    </header>
  );
}

/** Small neutral label, e.g. the standard a tool implements. */
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-surface-muted/85 px-3 py-1 font-mono text-xs font-medium text-muted">
      {children}
    </span>
  );
}

/** Raised surface for a tool or settings group. */
export const panelClass =
  'vault-card rounded-3xl border border-line bg-surface';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`${panelClass} ${className}`}>{children}</section>;
}
