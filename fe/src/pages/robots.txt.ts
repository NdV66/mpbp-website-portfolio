import type { APIRoute } from 'astro';
import { DEFAULT_SITE_URL } from '../config/site';
import { robotsTxt } from '../lib/seo/seo';

export const GET: APIRoute = ({ site }) =>
  new Response(robotsTxt(new URL('/sitemap.xml', site ?? DEFAULT_SITE_URL).href), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
