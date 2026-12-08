import { SITE_HOST,SITE_NAME } from '@/lib/site';
import { isLocale } from '@/lib/i18n/routing';
import { BRAND, brandGlyph } from '@/lib/brand-glyph';
import { ImageResponse } from 'next/og';

const size = { width: 1200, height: 630 };

// Share image for Open Graph/Twitter, one per locale. A route handler rather than the opengraph-image file
// convention, which would emit the internal /tr/… path in og:image.
const TEXT = {
  tr: { title: 'Güvenli Parola Oluşturucu', lead: 'Parola, PIN, hash, KDF ve JWT araçları. Tüm işlemler tarayıcınızda yapılır.' },
  en: { title: 'Secure Password Generator', lead: 'Password, PIN, hash, KDF and JWT tools. Everything runs in your browser.' },
};

export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{ lang: 'tr' }, { lang: 'en' }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const text = TEXT[isLocale(lang) ? lang : 'tr'];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          background: BRAND.tile,
          backgroundImage: 'radial-gradient(900px 420px at 50% -10%, rgba(61,220,116,0.18), transparent 70%)',
          color: '#d9e6d5',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #2c382b',
              background: '#0c0f0c',
            }}
          >
            {brandGlyph(76)}
          </div>
          {/* One text node: Satori leaves a visible gap between sibling text runs. */}
          <div style={{ display: 'flex', fontSize: 80, fontWeight: 700, letterSpacing: -2 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: 'flex', marginTop: 48, fontSize: 48, fontWeight: 700, lineHeight: 1.2 }}>
          {text.title}
        </div>
        <div style={{ display: 'flex', marginTop: 20, fontSize: 32, color: '#93a38f', lineHeight: 1.35 }}>
          {text.lead}
        </div>
        <div style={{ display: 'flex', marginTop: 40, fontSize: 28, color: BRAND.prompt, fontWeight: 600 }}>{SITE_HOST}</div>
      </div>
    ),
    { ...size },
  );
}
