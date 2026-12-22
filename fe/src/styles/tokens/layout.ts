import { fluid } from './fluid';

/**
 * Min-widths (px) at which the layout changes. Mobile first: base styles are for phones.
 * CSS custom properties cannot be used in media queries, so CSS Modules write
 * `@media (width >= 48rem)` (range syntax, enforced by Stylelint) using these values in rem (px / 16).
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1440,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/** Stacking order of page-level layers. Keys become `--z-<kebab-key>`. */
export const zIndex = {
  ctaBar: 90,
  /** Cookie banner: over the quick-contact bar, under the header. */
  consent: 95,
  header: 100,
  skipLink: 200,
} as const;

/** Height of the sticky header: 69 px on the 375 frame (menu button), from `xl` the full row. */
export const headerHeight = { mobile: '4.3125rem', desktop: '6.125rem' } as const;

/** Maximum content width (Figma: 1200 px column on the 1440 frame). */
export const containerMax = '75rem';

/** Horizontal page gutter: 20 px on the 375 frame, 120 px on the 1440 frame (both from Figma). */
export const gutter = fluid({ min: 20, max: 120 });

/** Vertical padding of a page section: 64 px on mobile, 112 px on desktop (from Figma). */
export const sectionPaddingY = fluid({ min: 64, max: 112 });
