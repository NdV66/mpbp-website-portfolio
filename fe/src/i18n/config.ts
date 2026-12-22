/**
 * Supported locales. English only for now. To add a language (e.g. Polish):
 *  1. add it here, 2. create `locales/<code>.ts` typed as `Dictionary`,
 *  3. register it in `locales/index.ts`. The compiler and the parity test do the rest.
 */
export const locales = ['en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Maps anything (e.g. `Astro.currentLocale`) to a supported locale, falling back to the default. */
export function resolveLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/**
 * Builds the URL of `path` in `locale`. The default locale has no prefix (`/`),
 * other locales do (`/pl/`). Matches Astro's `prefixDefaultLocale: false` routing.
 */
export function getLocalizedPath(locale: Locale, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  // Always true while English is the only locale; meaningful once a second one exists.
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  return locale === defaultLocale ? normalized : `/${String(locale)}${normalized}`;
}
