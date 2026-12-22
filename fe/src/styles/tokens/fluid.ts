const ROOT_FONT_SIZE_PX = 16;
const round = (value: number): number => Math.round(value * 10_000) / 10_000;
const rem = (px: number): string => `${round(px / ROOT_FONT_SIZE_PX)}rem`;

export interface FluidRange {
  /** Value in px at (and below) the smallest designed viewport. */
  min: number;
  /** Value in px at (and above) the largest designed viewport. */
  max: number;
}

/** Viewport widths (px) between which fluid values interpolate: the two designed frames. */
export const FLUID_VIEWPORT = { min: 375, max: 1440 } as const;

/**
 * Builds a CSS `clamp()` that scales linearly from `min` at the smallest designed
 * viewport to `max` at the largest one. Output is in `rem`, so it respects the user's
 * font size setting. Equal bounds collapse to a plain `rem` value.
 */
export function fluid({ min, max }: FluidRange, viewport: FluidRange = FLUID_VIEWPORT): string {
  if (min === max) return rem(min);
  const slope = (max - min) / (viewport.max - viewport.min);
  const intercept = min - slope * viewport.min;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${round(slope * 100)}vw, ${rem(max)})`;
}
