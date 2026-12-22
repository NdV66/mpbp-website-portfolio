/**
 * 4px-based spacing scale (rem). Keys become `--space-<key>`, with `.` written as `-`
 * (`1.5` -> `--space-1-5`). Fractional steps exist because the Figma file uses 6, 10, 14, 18,
 * 20 and 26 px in many components.
 */
export const spacing = {
  1: '0.25rem', // 4
  1.5: '0.375rem', // 6
  2: '0.5rem', // 8
  2.5: '0.625rem', // 10
  3: '0.75rem', // 12
  3.5: '0.875rem', // 14
  4: '1rem', // 16
  4.5: '1.125rem', // 18
  4.75: '1.25rem', // 20
  5: '1.5rem', // 24
  6.5: '1.625rem', // 26
  6: '2rem', // 32
  7: '3rem', // 48
  8: '4rem', // 64
  9: '6rem', // 96
  10: '7.5rem', // 120
} as const;

export type SpaceToken = keyof typeof spacing;

/** CSS custom property name part for a spacing step: `1.5` -> `1-5`. */
export const spaceName = (token: SpaceToken | string): string => String(token).replace('.', '-');

/** `var(--space-…)` reference for a spacing step. */
export const spaceVar = (token: SpaceToken): string => `var(--space-${spaceName(token)})`;
