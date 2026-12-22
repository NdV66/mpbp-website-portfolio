import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy } from './security';

const directive = (analytics: boolean, name: string) =>
  buildContentSecurityPolicy({ analytics }).directives?.find((entry) =>
    entry.startsWith(`${name} `),
  );

describe('buildContentSecurityPolicy', () => {
  it('lets nothing in from Google while analytics is off', () => {
    const policy = buildContentSecurityPolicy({ analytics: false });
    expect(JSON.stringify(policy)).not.toMatch(/google/i);
    expect(policy.scriptDirective).toBeUndefined();
  });

  it('lets the Google tag script load and report when analytics is on', () => {
    const policy = buildContentSecurityPolicy({ analytics: true });
    expect(policy.scriptDirective?.resources).toEqual([
      "'self'",
      'https://www.googletagmanager.com',
    ]);
    expect(directive(true, 'connect-src')).toContain('https://*.google-analytics.com');
    expect(directive(true, 'img-src')).toContain('https://*.google-analytics.com');
  });

  it('keeps the rest of the policy strict either way', () => {
    for (const analytics of [false, true]) {
      const { directives } = buildContentSecurityPolicy({ analytics });
      expect(directives).toContain("default-src 'self'");
      expect(directives).toContain("object-src 'none'");
      expect(directives).toContain("form-action 'self'");
      expect(directives?.join(' ')).not.toContain('doubleclick');
    }
  });
});
