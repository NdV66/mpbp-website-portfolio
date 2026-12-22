/** Box shadows from Figma. Keys become `--shadow-<key>`. */
export const shadows = {
  /** Form card (Figma 25:249): 0 8px 32px at 6% of the dark green-black. */
  card: '0 0.5rem 2rem 0 rgb(23 38 31 / 0.06)',
  /** Floating badge on the hero photo (Figma 23:64): 0 12px 32px at 14%. */
  badge: '0 0.75rem 2rem 0 rgb(23 38 31 / 0.14)',
  /** Sticky call-to-action bar on phones (Figma 27:496): 0 -4px 20px at 12%. */
  stickyBar: '0 -0.25rem 1.25rem 0 rgb(23 38 31 / 0.12)',
} as const;

export type ShadowToken = keyof typeof shadows;
