'use client';
/**
 * DevControl first-party analytics (bahriyilmaz.dev/admin): page views plus high-level product steps.
 * Inert unless NEXT_PUBLIC_DEVCONTROL_KEY is configured and the visitor accepts analytics in the consent banner.
 * Passwords, tool inputs, keys, and generated values are never sent.
 */
const configuredKey = (process.env.NEXT_PUBLIC_DEVCONTROL_KEY ?? '').trim();
export const DEVCONTROL_KEY = configuredKey && configuredKey !== 'off' ? configuredKey : '';
export const DEVCONTROL_ORIGIN = (
  process.env.NEXT_PUBLIC_DEVCONTROL_ORIGIN || 'https://devcontrol.up.railway.app'
).replace(/\/$/, '');

type Dca = (...args: unknown[]) => void;
declare global {
  interface Window {
    dca?: Dca;
    dcq?: unknown[];
  }
}

export function loadDevControl() {
  if (!DEVCONTROL_KEY || typeof window === 'undefined') return;
  if (!window.dca) {
    window.dcq = window.dcq || [];
    window.dca = function dca(...args: unknown[]) {
      window.dcq!.push(args);
    };
    const script = document.createElement('script');
    script.async = true;
    script.src = `${DEVCONTROL_ORIGIN}/a/t.js`;
    script.dataset.key = DEVCONTROL_KEY;
    script.dataset.endpoint = `${DEVCONTROL_ORIGIN}/api/a/collect`;
    document.head.appendChild(script);
  }
  window.dca('consent', true);
}

export function stopDevControl() {
  if (typeof window !== 'undefined') window.dca?.('consent', false);
}

/** Sends a non-sensitive product event when DevControl analytics is active; otherwise a no-op. */
export function track(name: string, props?: Record<string, string | number | boolean>) {
  try {
    window.dca?.('track', name, props ?? {});
  } catch {
    /* analytics must never break the app */
  }
}
