import type { APIRoute } from 'astro';
import { brandImages } from '../config/site';
import { defaultLocale, getTranslator } from '../i18n';
import { colors } from '../styles/tokens/colors';

export const GET: APIRoute = () => {
  const t = getTranslator(defaultLocale);
  const manifest = {
    name: t('site.name'),
    short_name: t('site.brand'),
    lang: defaultLocale,
    start_url: '/',
    display: 'browser',
    theme_color: colors.cream,
    background_color: colors.cream,
    icons: [
      { src: brandImages.icon192, sizes: '192x192', type: 'image/png' },
      { src: brandImages.icon512, sizes: '512x512', type: 'image/png' },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { 'content-type': 'application/manifest+json' },
  });
};
