import type { APIRoute } from 'astro';
import { DEFAULT_SITE_URL, indexablePaths } from '../config/site';
import { getLocalizedPath, locales } from '../i18n';
import { sitemapXml } from '../lib/seo/seo';

export const GET: APIRoute = ({ site }) => {
  const urls = locales.flatMap((locale) =>
    indexablePaths.map((path) => {
      const url = new URL(getLocalizedPath(locale, path), site ?? DEFAULT_SITE_URL).href;
      // Pages are folders on the host, so this is their address without a redirect.
      return url.endsWith('/') ? url : `${url}/`;
    }),
  );
  return new Response(sitemapXml(urls), { headers: { 'content-type': 'application/xml' } });
};
