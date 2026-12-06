'use client';

import { useEffect } from 'react';

/** Registers the versioned Service Worker for PWA installability and offline fallback without stale asset lock-in. */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    let registration: ServiceWorkerRegistration | undefined;

    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        registration = reg;
      })
      .catch(() => {
        /* SW registration failure must never disrupt the app */
      });

    const checkUpdate = () => {
      if (document.visibilityState === 'visible') {
        void registration?.update().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', checkUpdate);
    return () => document.removeEventListener('visibilitychange', checkUpdate);
  }, []);

  return null;
}

