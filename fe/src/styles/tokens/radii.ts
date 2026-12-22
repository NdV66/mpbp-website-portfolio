/** Border radii from Figma. Keys become `--radius-<key>`. */
export const radii = {
  /** Buttons (Figma `radius/s`). */
  sm: '0.375rem', // 6
  /** Chips. */
  md: '0.5rem', // 8
  /** Service card photos. */
  lg: '0.625rem', // 10
  /** Cards, project and review photos. */
  xl: '0.75rem', // 12
  /** Map and large panels (16 px). */
  '2xl': '1rem',
  /** Hero photo and form card (20 px). */
  '3xl': '1.25rem',
  /** Floating stat badge (14 px). */
  badge: '0.875rem',
  /** Pills (photo captions). */
  pill: '999px',
} as const;

export type RadiusToken = keyof typeof radii;
