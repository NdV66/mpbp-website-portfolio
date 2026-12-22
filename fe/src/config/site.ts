import { routes } from './routes';
import type { Locale } from '../i18n/config';

/**
 * Address of the published site, used for canonical and sharing links. The build overrides it
 * with `SITE_URL` (see `.env.example`); the default is the client's domain.
 */
export const DEFAULT_SITE_URL = 'https://mpbpgroupltd.co.uk';

/** Open Graph wants a language with a territory. */
export const openGraphLocales: Record<Locale, string> = { en: 'en_GB' };

/** Pages that search engines may list (without the locale prefix). */
export const indexablePaths = ['/', routes.privacy, routes.cookies, routes.terms] as const;

/** Files in `public/`, drawn by `scripts/render-brand-images.mjs`. */
export const brandImages = {
  share: { path: '/og-image.png', width: 1200, height: 630 },
  icon192: '/icon-192.png',
  icon512: '/icon-512.png',
  appleTouch: '/apple-touch-icon.png',
  faviconSvg: '/favicon.svg',
  faviconIco: '/favicon.ico',
} as const;
