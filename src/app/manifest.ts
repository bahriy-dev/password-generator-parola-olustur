import { SITE_NAME } from '@/lib/site';
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: `${SITE_NAME} — Güvenlik ve Geliştirici Araçları`,
    short_name: SITE_NAME,
    description:
      'Güvenli parola, passphrase, hash, şifreleme, token ve veri dönüştürme işlemleri için geliştirilmiş ücretsiz araç platformu.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#070907',
    theme_color: '#070907',
    orientation: 'any',
    categories: ['utilities', 'security', 'developer'],
    lang: 'tr',
    icons: [
      {
        src: '/pwa-icons/any-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-icons/any-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-icons/maskable-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/pwa-icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/pwa-icons/monochrome-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'monochrome',
      },
      {
        src: '/pwa-icons/monochrome-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'monochrome',
      },
      {
        src: '/icons/monochrome.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'monochrome',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Tüm Araçlar',
        short_name: 'Araçlar',
        url: '/araclar',
      },
      {
        name: 'Hash Hesaplama',
        short_name: 'Hash',
        url: '/hash',
      },
      {
        name: 'Toplu Parola',
        short_name: 'Toplu',
        url: '/toplu-parola',
      },
    ],
  };
}
