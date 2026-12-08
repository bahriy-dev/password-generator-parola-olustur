import { BRAND, brandGlyph } from '@/lib/brand-glyph';
import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// Home-screen icon: opaque square canvas so iOS clips clean rounded corners without black/white artifacts.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.tile }}>
        {brandGlyph(112)}
      </div>
    ),
    { ...size },
  );
}
