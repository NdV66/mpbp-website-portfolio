import { fluid, type FluidRange } from './fluid';

/**
 * Font stacks. Libre Baskerville (headings) and DM Sans (text), self-hosted as variable fonts
 * through @fontsource-variable (family names carry the `Variable` suffix).
 * Keys become `--font-<kebab-key>`.
 */
export const fontFamilies = {
  heading: "'Libre Baskerville Variable', Georgia, 'Times New Roman', serif",
  body: "'DM Sans Variable', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
} as const;

export const fontWeights = { regular: 400, semibold: 600 } as const;

type FontFamily = keyof typeof fontFamilies;
type FontWeight = keyof typeof fontWeights;

export interface TextStyle {
  family: FontFamily;
  weight: FontWeight;
  /** Font size in px, or a range that scales fluidly between the mobile and desktop frames. */
  size: number | FluidRange;
  /** Unitless line height. */
  lineHeight: number;
  /** Letter spacing in em (Figma percent / 100). */
  letterSpacing: number;
  italic?: boolean;
  uppercase?: boolean;
}

/**
 * Text styles from Figma (Desktop/*, Mobile/*, Text/*).
 * Keys become `--text-<kebab-key>-<property>`.
 */
export const textStyles = {
  display: {
    family: 'heading',
    weight: 'semibold',
    size: { min: 37, max: 60 },
    lineHeight: 1.04,
    letterSpacing: -0.01,
  },
  h2: {
    family: 'heading',
    weight: 'semibold',
    size: { min: 28, max: 40 },
    lineHeight: 1.12,
    letterSpacing: -0.0075,
  },
  h3: {
    family: 'heading',
    weight: 'semibold',
    size: { min: 19, max: 23 },
    lineHeight: 1.2,
    letterSpacing: -0.0025,
  },
  /** The desktop H3 size on every screen: the step cards use it on the mobile frame too (26:356). */
  h3Fixed: {
    family: 'heading',
    weight: 'semibold',
    size: 23,
    lineHeight: 1.2,
    letterSpacing: -0.0025,
  },
  titleSerif: {
    family: 'heading',
    weight: 'semibold',
    size: 18,
    lineHeight: 1.2,
    letterSpacing: -0.005,
  },
  titleSans: { family: 'body', weight: 'semibold', size: 18, lineHeight: 1.4, letterSpacing: 0 },
  quote: {
    family: 'heading',
    weight: 'regular',
    size: 18,
    lineHeight: 1.5,
    letterSpacing: 0,
    italic: true,
  },
  bodyL: {
    family: 'body',
    weight: 'regular',
    size: { min: 17, max: 19 },
    lineHeight: 1.6,
    letterSpacing: 0,
  },
  body: { family: 'body', weight: 'regular', size: 16, lineHeight: 1.62, letterSpacing: 0 },
  small: { family: 'body', weight: 'regular', size: 14, lineHeight: 1.57, letterSpacing: 0 },
  label: { family: 'body', weight: 'semibold', size: 15, lineHeight: 1.4, letterSpacing: 0 },
  /** Big number in the hero badge (Figma 23:65). */
  stat: {
    family: 'heading',
    weight: 'semibold',
    size: 35,
    lineHeight: 1.12,
    letterSpacing: -0.015,
  },
  caption: { family: 'body', weight: 'semibold', size: 13, lineHeight: 1.57, letterSpacing: 0 },
  // Logo wordmark (Figma 37:446). Letter spacing 1.92px at 24px = 0.08em.
  logoName: {
    family: 'heading',
    weight: 'regular',
    size: 24,
    lineHeight: 1.05,
    letterSpacing: 0.08,
  },
  logoTagline: {
    family: 'heading',
    weight: 'regular',
    size: 11.141,
    lineHeight: 1.25,
    letterSpacing: 0,
    italic: true,
  },
  // Figma stores letter spacing in percent: eyebrow is 12% (1.56px at 13px), uppercase.
  eyebrow: {
    family: 'body',
    weight: 'semibold',
    size: 13,
    lineHeight: 1.4,
    letterSpacing: 0.12,
    uppercase: true,
  },
} as const satisfies Record<string, TextStyle>;

export type TextStyleToken = keyof typeof textStyles;

const ROOT_FONT_SIZE_PX = 16;

/** CSS font-size for a style: plain rem, or a fluid clamp() for ranges. */
export const textSize = (style: TextStyle): string =>
  typeof style.size === 'number' ? `${style.size / ROOT_FONT_SIZE_PX}rem` : fluid(style.size);
