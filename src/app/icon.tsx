import { BRAND, brandGlyph } from '@/lib/brand-glyph';
import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

// Browser tab icon: the terminal prompt mark on the phosphor-black tile.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, background: BRAND.tile }}>
        {brandGlyph(24)}
      </div>
    ),
    { ...size },
  );
}
