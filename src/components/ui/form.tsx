'use client';

import { useLocale } from '@/lib/i18n';
import { AlertTriangle, Check, CheckCircle2, Copy, Info, XCircle } from 'lucide-react';
import { useAdoptPreHydrationValue, useHydrated } from '@/lib/hydration';
import { cloneElement, forwardRef, isValidElement, useEffect, useId, useImperativeHandle, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

// Shared form vocabulary: every tool composes these so spacing, focus, and typography stay consistent.

const control =
  'w-full rounded-sm border border-line-strong bg-bg px-3 py-2 font-mono text-base text-fg caret-primary sm:text-sm placeholder:text-subtle transition-[border-color,box-shadow] hover:border-subtle focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-none disabled:opacity-60';

export const controlClass = control;

/** Selected state for toggle chips (presets, filters). */
export const selectedClass = 'border-primary bg-primary-soft text-primary-soft-fg font-medium';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'border border-primary bg-primary text-primary-fg font-semibold hover:border-primary-hover hover:bg-primary-hover dark:shadow-[0_0_20px_-6px_var(--glow)]',
  secondary: 'border border-line-strong bg-transparent text-fg hover:border-primary hover:text-primary',
  ghost: 'text-muted hover:bg-surface-muted hover:text-primary',
};

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md' }>(
  function Button({ variant = 'secondary', size = 'md', className = '', type = 'button', disabled, ...props }, ref) {
    // Before hydration a submit button would post the form natively and reload the page, losing what was typed.
    const hydrated = useHydrated();
    const sizing = size === 'sm' ? 'h-8 px-2.5 text-[12px] gap-1.5 rounded-sm' : 'h-10 px-4 text-[13px] gap-2 rounded-sm';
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
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-fg">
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
        className="mt-0.5 size-5 shrink-0 rounded-none border-line-strong accent-primary cursor-pointer sm:size-4"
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
export function Segmented<T extends string>({ value, options, onChange, label, size = 'md', fill = false }: { value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (value: T) => void; label: string; size?: 'sm' | 'md'; fill?: boolean }) {
  const values = options.map((o) => o.value);
  const focusable = values.includes(value) ? value : values[0];
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={(e) => radioGroupKeyDown(e, values, value, onChange)} style={fill ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } : undefined} className={`${fill ? 'grid w-full' : 'inline-flex max-w-full flex-wrap'} gap-1 rounded-sm border border-line bg-surface p-1`}>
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
            className={`inline-flex items-center gap-1.5 rounded-sm font-medium transition-colors cursor-pointer ${fill ? 'min-w-0 justify-center text-center leading-tight' : 'whitespace-nowrap'} ${size === 'sm' ? 'px-2 py-1.5 text-[12px] sm:px-3' : 'px-4 py-2 text-[13px]'} ${active
                ? 'bg-primary text-primary-fg dark:shadow-[0_0_16px_-6px_var(--glow)]'
                : 'text-muted hover:bg-surface-muted hover:text-primary'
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
    <div className="overflow-hidden rounded-sm border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-muted px-3 py-1.5">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          <span aria-hidden className="text-primary">&gt;</span>
          <label htmlFor={id} className="truncate">{label}</label>
        </span>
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
        className="w-full resize-y bg-bg px-3.5 py-3 font-mono text-[13px] leading-relaxed text-fg break-all focus:outline-none"
      />
    </div>
  );
}

const NOTICE_TONES = {
  info: { box: 'border-line border-l-primary bg-surface text-fg', icon: Info, iconClass: 'text-primary' },
  warning: { box: 'border-warning/40 border-l-warning bg-warning-soft text-warning', icon: AlertTriangle, iconClass: 'text-warning' },
  error: { box: 'border-danger/40 border-l-danger bg-danger-soft text-danger', icon: XCircle, iconClass: 'text-danger' },
  success: { box: 'border-success/40 border-l-success bg-success-soft text-success', icon: CheckCircle2, iconClass: 'text-success' },
};

export function Notice({ tone = 'info', children, role }: { tone?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode; role?: 'status' | 'alert' }) {
  const { box, icon: Icon, iconClass } = NOTICE_TONES[tone];
  return (
    <div role={role ?? (tone === 'error' ? 'alert' : undefined)} className={`flex items-start gap-2.5 rounded-sm border border-l-2 px-3.5 py-3 text-[13px] leading-relaxed ${box}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${iconClass}`} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Keyboard key hint, e.g. <Kbd>R</Kbd>. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-line-strong bg-bg px-1.5 font-mono text-[11px] font-semibold text-fg">
      {children}
    </kbd>
  );
}

/** Page-level heading block shared by every route: one H1, optional lead paragraph and meta row. */
export function PageHeader({ title, description, meta }: { title: ReactNode; description?: ReactNode; meta?: ReactNode }) {
  return (
    <header className="space-y-3">
      <div className="flex items-baseline gap-2.5">
        <span aria-hidden className="term-glow shrink-0 text-2xl font-bold text-primary sm:text-[2rem]">&gt;</span>
        <h1 className="text-2xl font-bold tracking-[-0.04em] text-fg sm:text-[2rem] sm:leading-[1.15]">{title}</h1>
      </div>
      {description && <p className="max-w-2xl text-[14px] leading-relaxed text-muted">{description}</p>}
      {meta && <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[13px] text-muted">{meta}</div>}
    </header>
  );
}

/** Small neutral label, e.g. the standard a tool implements. */
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-primary/40 bg-primary-soft px-2.5 py-0.5 font-mono text-xs font-medium text-primary-soft-fg">
      {children}
    </span>
  );
}

/** Raised surface for a tool or settings group. */
export const panelClass =
  'term-card rounded-sm border border-line bg-surface';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`${panelClass} ${className}`}>{children}</section>;
}
