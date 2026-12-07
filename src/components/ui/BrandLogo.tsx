import { SITE_NAME } from '@/lib/site';

/** Masked-password mark: two hidden characters and a caret. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center rounded-[11px] border border-slate-950/15 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_-1px_rgba(11,15,25,0.28)] dark:border-white/15 dark:from-indigo-500/20 dark:via-slate-900 dark:to-black dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_10px_-2px_rgba(79,70,229,0.45)] ${className}`}
    >
      <svg viewBox="0 0 20 20" className="size-[62%]">
        <circle cx="5" cy="10" r="1.9" className="fill-white" />
        <circle cx="10" cy="10" r="1.9" className="fill-white" />
        <rect x="13.4" y="5.2" width="2" height="9.6" rx="1" className="fill-indigo-400" />
      </svg>
    </span>
  );
}

/** Wordmark used in the header, mobile drawer and footer. */
export function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5 select-none">
      <BrandMark />
      <span className="text-[15px] font-semibold tracking-[-0.025em] text-fg">{SITE_NAME}</span>
    </span>
  );
}
