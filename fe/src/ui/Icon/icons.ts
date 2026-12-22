/** Rendered sizes: xs 14px, sm 18px, md 20px, lg 22px, xl 24px. */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface IconPath {
  d: string;
  strokeLinecap?: 'round';
  strokeLinejoin?: 'round';
}

interface IconDefinition {
  viewBox: string;
  strokeWidth: number;
  /** Natural size in the design. */
  size: IconSize;
  paths: readonly IconPath[];
}

/**
 * Icon geometry copied 1:1 from the Figma file (stroke icons). Colors are not baked in:
 * icons stroke with `currentColor`, so they follow the surrounding text color.
 * The Figma node of each icon is noted for reference.
 */
export const iconDefinitions = {
  /** Text link arrow (22:20). */
  arrow: {
    viewBox: '0 0 18 18',
    strokeWidth: 2,
    size: 'sm',
    paths: [
      {
        d: 'M3.75 9H14.25M9.75 13.5L14.25 9L9.75 4.5',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
    ],
  },
  /** Trust item badge (22:31). */
  check: {
    viewBox: '0 0 18 18',
    strokeWidth: 2.2,
    size: 'sm',
    paths: [
      { d: 'M3.75 9.375L7.125 12.75L14.25 5.625', strokeLinecap: 'round', strokeLinejoin: 'round' },
    ],
  },
  /** Area chip and map marker (22:67, 25:321). */
  pin: {
    viewBox: '0 0 18 18',
    strokeWidth: 2,
    size: 'sm',
    paths: [
      {
        d: 'M9 15.75C9 15.75 3.75 11.1 3.75 7.125C3.75 5.73261 4.30312 4.39726 5.28769 3.41269C6.27226 2.42812 7.60761 1.875 9 1.875C10.3924 1.875 11.7277 2.42812 12.7123 3.41269C13.6969 4.39726 14.25 5.73261 14.25 7.125C14.25 11.1 9 15.75 9 15.75Z',
      },
      {
        d: 'M10.875 7.125C10.875 8.16053 10.0355 9 9 9C7.96447 9 7.125 8.16053 7.125 7.125C7.125 6.08947 7.96447 5.25 9 5.25C10.0355 5.25 10.875 6.08947 10.875 7.125Z',
      },
    ],
  },
  /** Photo placeholder caption (22:25). */
  camera: {
    viewBox: '0 0 14 14',
    strokeWidth: 2,
    size: 'xs',
    paths: [
      {
        d: 'M2.33333 4.66667H4.08333L4.95833 3.5H9.04167L9.91667 4.66667H11.6667V11.0833H2.33333V4.66667Z',
        strokeLinejoin: 'round',
      },
      {
        d: 'M9.04167 7.58333C9.04167 8.71091 8.12758 9.625 7 9.625C5.87242 9.625 4.95833 8.71091 4.95833 7.58333C4.95833 6.45575 5.87242 5.54167 7 5.54167C8.12758 5.54167 9.04167 6.45575 9.04167 7.58333Z',
      },
    ],
  },
  /** Select dropdown indicator (25:276). */
  chevron: {
    viewBox: '0 0 18 18',
    strokeWidth: 2,
    size: 'sm',
    paths: [{ d: 'M4.5 6.75L9 11.25L13.5 6.75', strokeLinecap: 'round', strokeLinejoin: 'round' }],
  },
  /** File dropzone (25:285). */
  upload: {
    viewBox: '0 0 20 20',
    strokeWidth: 2,
    size: 'md',
    paths: [
      {
        d: 'M10 13.3333V4.16667M14.1667 8.33333L10 4.16667L5.83333 8.33333M4.16667 15.8333H15.8333',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
    ],
  },
  /** WhatsApp button (22:13). Also used at `lg` for the contact card (25:298). */
  whatsapp: {
    viewBox: '0 0 20 20',
    strokeWidth: 1.8,
    size: 'md',
    paths: [
      {
        d: 'M3.33333 16.6667L4.5 13.1667C3.73336 11.7588 3.49969 10.1218 3.84181 8.55569C4.18392 6.98955 5.07891 5.59913 6.36279 4.63919C7.64667 3.67925 9.23345 3.21408 10.8324 3.3289C12.4314 3.44373 13.9354 4.13086 15.0689 5.2644C16.2025 6.39794 16.8896 7.90198 17.0044 9.50093C17.1193 11.0999 16.6541 12.6867 15.6941 13.9705C14.7342 15.2544 13.3438 16.1494 11.7776 16.4915C10.2115 16.8336 8.57453 16.6 7.16667 15.8333L3.33333 16.6667Z',
        strokeLinejoin: 'round',
      },
      {
        d: 'M7.5 8.75C7.91667 10.4167 9.58333 12.0833 11.25 12.5L12.25 11.5L13.75 12.25',
        strokeLinecap: 'round',
      },
    ],
  },
  /** Contact card (25:306). */
  phone: {
    viewBox: '0 0 22 22',
    strokeWidth: 1.9,
    size: 'lg',
    paths: [
      {
        d: 'M4.58333 3.66667H8.25L10.0833 8.25L7.79167 9.625C8.77338 11.6156 10.3844 13.2266 12.375 14.2083L13.75 11.9167L18.3333 13.75V17.4167C18.3333 17.6598 18.2368 17.8929 18.0648 18.0648C17.8929 18.2368 17.6598 18.3333 17.4167 18.3333C13.841 18.116 10.4685 16.5976 7.93543 14.0646C5.40238 11.5315 3.88396 8.15901 3.66667 4.58333C3.66667 4.34022 3.76324 4.10706 3.93515 3.93515C4.10706 3.76324 4.34022 3.66667 4.58333 3.66667Z',
        strokeLinejoin: 'round',
      },
    ],
  },
  /** Contact card (25:313). */
  mail: {
    viewBox: '0 0 22 22',
    strokeWidth: 1.9,
    size: 'lg',
    paths: [
      {
        d: 'M5.04167 5.04167H16.9583C17.9709 5.04167 18.7917 5.86248 18.7917 6.875V15.125C18.7917 16.1375 17.9709 16.9583 16.9583 16.9583H5.04167C4.02914 16.9583 3.20833 16.1375 3.20833 15.125V6.875C3.20833 5.86248 4.02914 5.04167 5.04167 5.04167Z',
      },
      { d: 'M3.66667 6.41667L11 11.9167L18.3333 6.41667', strokeLinejoin: 'round' },
    ],
  },
  /** Timing note (24:129). */
  clock: {
    viewBox: '0 0 18 18',
    strokeWidth: 2,
    size: 'sm',
    paths: [
      {
        d: 'M15.375 9C15.375 12.5208 12.5208 15.375 9 15.375C5.47918 15.375 2.625 12.5208 2.625 9C2.625 5.47918 5.47918 2.625 9 2.625C12.5208 2.625 15.375 5.47918 15.375 9Z',
      },
      { d: 'M9 5.625V9L11.25 10.5', strokeLinecap: 'round' },
    ],
  },
  /** Mobile menu button (26:185). */
  menu: {
    viewBox: '0 0 22 22',
    strokeWidth: 2,
    size: 'lg',
    paths: [
      {
        d: 'M3.66667 6.41667H18.3333M3.66667 11H18.3333M3.66667 15.5833H18.3333',
        strokeLinecap: 'round',
      },
    ],
  },
  /**
   * Close button for the mobile menu. NOT in the Figma file: drawn in the style of `menu`
   * (same grid, stroke and caps). Replace if the design adds one.
   */
  close: {
    viewBox: '0 0 22 22',
    strokeWidth: 2,
    size: 'lg',
    paths: [{ d: 'M5.5 5.5L16.5 16.5M16.5 5.5L5.5 16.5', strokeLinecap: 'round' }],
  },
} as const satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof iconDefinitions;
