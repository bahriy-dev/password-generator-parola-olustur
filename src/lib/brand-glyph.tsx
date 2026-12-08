/** Terminal prompt mark (">_") drawn on a 20×20 grid; shared by the favicon, app icons and the share image. */
export const BRAND = {
  tile: '#070907',
  prompt: '#3ddc74',
  caret: '#d9e6d5',
};

/** Plain function (not a component) so Satori/ImageResponse gets a ready element tree. */
export function brandGlyph(size: number, colors: { prompt: string; caret: string } = BRAND) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20">
      <path d="M4 5.2 L9.2 10 L4 14.8" fill="none" stroke={colors.prompt} strokeWidth="2.3" strokeLinecap="square" strokeLinejoin="miter" />
      <rect x="10.6" y="13.2" width="6.2" height="2.3" fill={colors.caret} />
    </svg>
  );
}
