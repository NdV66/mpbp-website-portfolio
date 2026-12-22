/** Transition durations. Keys become `--duration-<key>`. Reduced motion is handled globally. */
export const durations = {
  fast: '150ms',
  base: '250ms',
} as const;

/** Easing curves. Keys become `--ease-<key>`. */
export const easings = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;
