/**
 * Content security policy of the built pages. Astro writes it into a `<meta>` element and adds
 * the hashes of the scripts and styles it puts into each page, so the policy follows every build.
 * Headers a `<meta>` cannot express (framing, HSTS) are set by the web server (`be/README.md`).
 * It applies to builds only, not to `astro dev`.
 */
import { createHash } from 'node:crypto';
import type { AstroUserConfig } from 'astro';
import { buildTokensCss } from '../styles/tokens/css';
import { GOOGLE_TAG_ORIGIN } from './analytics';

// The token stylesheet is written by hand into the head, so Astro does not hash it for us.
const tokensHash =
  `sha256-${createHash('sha256').update(buildTokensCss()).digest('base64')}` as const;

type Policy = Extract<NonNullable<NonNullable<AstroUserConfig['security']>['csp']>, object>;

/**
 * What Google Analytics 4 needs when no advertising features are used (Google's guide to a
 * content security policy for the Google tag): the tag script, and the places it sends data to.
 */
const analyticsSources = {
  script: [GOOGLE_TAG_ORIGIN],
  img: [GOOGLE_TAG_ORIGIN, 'https://*.google-analytics.com'],
  connect: [GOOGLE_TAG_ORIGIN, 'https://*.google-analytics.com', 'https://*.google.com'],
} as const;

const sources = (...list: readonly string[]) => list.join(' ');

/** The policy of the built pages. With `analytics` the Google tag may load, and nothing else changes. */
export function buildContentSecurityPolicy({ analytics }: { analytics: boolean }): Policy {
  return {
    directives: [
      "default-src 'self'",
      analytics ? `img-src ${sources("'self'", ...analyticsSources.img)}` : "img-src 'self'",
      "font-src 'self'",
      analytics
        ? `connect-src ${sources("'self'", ...analyticsSources.connect)}`
        : "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ],
    ...(analytics
      ? { scriptDirective: { resources: ["'self'", ...analyticsSources.script] } }
      : {}),
    styleDirective: {
      hashes: [{ hash: tokensHash, kind: 'element' }],
      resources: [
        { resource: "'self'", kind: 'element' },
        // Components set CSS custom properties through `style` attributes.
        { resource: "'unsafe-inline'", kind: 'attribute' },
      ],
    },
  };
}
