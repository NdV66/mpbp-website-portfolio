/**
 * Brand colors. Source of truth: Figma collection "Brand", mode "B · Navy & brick"
 * (file uy6AR3mjuKzK1HY5n36eBf). Keys become CSS variables: `--color-<kebab-key>`.
 */
export const colors = {
  /** Main text on light backgrounds. */
  ink: '#1a1d22',
  /** Secondary text on light backgrounds. */
  muted: '#5c6068',
  /** Brand navy: primary buttons, dark sections. */
  primary: '#1f2a3a',
  primaryDark: '#151d29',
  /** Brand brick: accents, step numbers, eyebrows. */
  accent: '#b5543a',
  accentLight: '#ebc9bb',
  /**
   * Accent for SMALL text (eyebrows). The design's brick #b5543a only reaches 4.3:1 on cream and
   * 3.8:1 on stone at 13px (WCAG AA needs 4.5:1); this darker shade gives 5.5:1 and 4.8:1.
   */
  accentText: '#984a37',
  /** Hover state of accent surfaces. Derived (accent mixed with 18% primary-dark), not in Figma. */
  accentDark: '#984a37',
  /** Page background. */
  cream: '#f4f0e8',
  /** Alternate section background. */
  stone: '#e8e1d5',
  /** Card and field surface. */
  paper: '#ffffff',
  /** Borders and dividers. */
  line: '#d8d0c2',
  /** Text on dark (navy) backgrounds. */
  onDark: '#f4f0e8',
  onDarkMuted: '#b3bac6',
  /** WhatsApp green: stroke of the WhatsApp icon in the design. */
  whatsapp: '#1e8e4e',
  /** Grey placeholder behind photos that have not been supplied yet. */
  photoPlaceholder: '#d9d9d6',
  /** Diagonal lines drawn across the grey photo placeholder. */
  photoPlaceholderLine: '#a8a8a6',
  /**
   * Validation errors (text and field border). Not in Figma, the design has no error state.
   * 5.75:1 on cream and 6.5:1 on white, so it passes WCAG AA for small text.
   */
  error: '#b3261e',
  /** Text of the caption pill on photo placeholders. */
  photoCaption: '#40403d',
} as const;

export type ColorToken = keyof typeof colors;
