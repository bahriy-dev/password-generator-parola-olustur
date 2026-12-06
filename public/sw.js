const CACHE_VERSION = 'parola-olustur-v2';
const PRECACHE_URLS = [
  '/',
  '/araclar',
  '/hash',
  '/manifest.webmanifest',
  '/pwa-icons/any-192.png',
  '/pwa-icons/any-512.png',
  '/pwa-icons/maskable-192.png',
  '/pwa-icons/maskable-512.png',
  '/pwa-icons/monochrome-192.png',
  '/pwa-icons/monochrome-512.png',
  '/icons/monochrome.svg',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url))),
    ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigation documents use Network-First so fresh HTML & per-request CSP nonces are served when online,
  // falling back to the cached copy when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/')),
        ),
    );
    return;
  }

  // Immutable content-hashed static bundles and PWA icon assets use Cache-First.
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/pwa-icons/') ||
    url.pathname.startsWith('/icons/')
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});

