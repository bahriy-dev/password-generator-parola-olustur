import { BRAND, brandGlyph } from '@/lib/brand-glyph';
import { ImageResponse } from 'next/og';

type VariantConfig = {
  size: number;
  kind: 'any' | 'maskable' | 'monochrome';
};

const VARIANTS: Record<string, VariantConfig> = {
  'any-192.png': { size: 192, kind: 'any' },
  'any-512.png': { size: 512, kind: 'any' },
  'maskable-192.png': { size: 192, kind: 'maskable' },
  'maskable-512.png': { size: 512, kind: 'maskable' },
  'monochrome-192.png': { size: 192, kind: 'monochrome' },
  'monochrome-512.png': { size: 512, kind: 'monochrome' },
};

export const dynamic = 'force-static';

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ variant: string }> },
) {
  const { variant } = await params;
  const config = VARIANTS[variant];
  if (!config) {
    return new Response('Not Found', { status: 404 });
  }

  const { size, kind } = config;
  const isMono = kind === 'monochrome';
  // Maskable & monochrome glyphs stay strictly inside the inner ~62-64% safe zone for Android adaptive masks.
  const glyphSize =
    kind === 'any'
      ? Math.round(size * 0.64)
      : kind === 'maskable'
        ? Math.round(size * 0.56)
        : Math.round(size * 0.62);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isMono ? 'transparent' : BRAND.tile,
          borderRadius: kind === 'any' ? Math.round(size * 0.12) : 0,
        }}
      >
        {brandGlyph(glyphSize, isMono ? { prompt: '#000000', caret: '#000000' } : BRAND)}
      </div>
    ),
    { width: size, height: size },
  );
}

