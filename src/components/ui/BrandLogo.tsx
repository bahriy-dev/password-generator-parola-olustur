import { SITE_NAME } from '@/lib/site';

/** Terminal prompt mark: a chevron and a block caret on a phosphor-black tile. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center rounded-sm border border-fg/15 bg-[#070907] dark:border-primary/30 dark:shadow-[0_0_14px_-4px_var(--glow)] ${className}`}
    >
      <svg viewBox="0 0 20 20" className="size-[70%]">
        <path d="M4 5.2 L9.2 10 L4 14.8" fill="none" stroke="#3ddc74" strokeWidth="2.3" strokeLinecap="square" />
        <rect x="10.6" y="13.2" width="6.2" height="2.3" fill="#d9e6d5" className="motion-safe:animate-[term-blink_1.1s_steps(1,end)_infinite]" />
      </svg>
    </span>
  );
}

/** Wordmark used in the header, mobile drawer and footer: the site name written as a shell path. */
export function BrandLogo() {
  const slug = SITE_NAME.toLocaleLowerCase('tr').replace(/\s+/g, '-');
  return (
    <span className="flex items-center gap-2.5 select-none">
      <BrandMark />
      <span className="font-mono text-[14px] font-semibold tracking-tight text-fg">
        <span aria-hidden className="text-primary">~/</span>
        {slug}
      </span>
    </span>
  );
}
