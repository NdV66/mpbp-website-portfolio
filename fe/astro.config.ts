import react from '@astrojs/react';
import { defineConfig } from 'astro/config';
import { readMeasurementId } from './src/config/analytics';
import { buildContentSecurityPolicy } from './src/config/security';
import { DEFAULT_SITE_URL } from './src/config/site';
import { defaultLocale, locales } from './src/i18n/config';

// The pages read the same variable the same way, so the policy and the banner always agree on
// whether analytics is on.
const analytics = Boolean(readMeasurementId(process.env));

export default defineConfig({
  site: process.env['SITE_URL'] || DEFAULT_SITE_URL,
  integrations: [react()],
  security: { csp: buildContentSecurityPolicy({ analytics }) },
  // The site has no code blocks, and the highlighter does not work under the policy.
  markdown: { syntaxHighlight: false },
  // The styles are small (about 11 kB compressed) and would otherwise block the first paint.
  build: { inlineStylesheets: 'always' },
  vite: {
    // In production the web server forwards /api to the sender service; in development Vite does.
    server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
  },
  i18n: {
    // Single source of truth: src/i18n/config.ts. Default locale is served without a prefix.
    locales: [...locales],
    defaultLocale,
    routing: { prefixDefaultLocale: false },
  },
});
