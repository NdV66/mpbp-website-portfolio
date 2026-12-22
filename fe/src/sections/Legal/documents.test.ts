import { describe, expect, it } from 'vitest';
import { cookieSettingsAnchor } from '../../config/routes';
import { getTranslator } from '../../i18n';
import { legalSections, type LegalKind } from './documents';

const t = getTranslator('en');
const kinds: LegalKind[] = ['privacy', 'cookies', 'terms'];

describe.each(kinds)('legal sections: %s', (kind) => {
  const sections = legalSections(kind, t, 'en');

  it('has sections with a heading and a body', () => {
    expect(sections.length).toBeGreaterThan(3);
    for (const section of sections) {
      expect(section.heading.trim()).not.toBe('');
      expect(section.body.trim()).not.toBe('');
    }
  });

  it('has unique anchors', () => {
    const ids = sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has every placeholder filled in', () => {
    const text = JSON.stringify(sections);
    expect(text).not.toMatch(/\{\w+\}/);
  });
});

describe('legalSections', () => {
  it('keeps the cookie settings anchor the footer link points to', () => {
    const ids = legalSections('cookies', t, 'en').map((section) => section.id);
    expect(ids).toContain(cookieSettingsAnchor);
  });

  it('names the company and how to reach it in the privacy policy', () => {
    const who = legalSections('privacy', t, 'en')[0];
    expect(who?.body).toContain('MPBP Group Ltd');
    expect(who?.body).toContain('01234567');
    expect(who?.body).toContain('RG1 1AB');
  });

  it('links the privacy policy from the other two texts and the cookie policy from the privacy policy', () => {
    const hrefs = (kind: LegalKind) =>
      legalSections(kind, t, 'en').flatMap((section) => (section.link ? [section.link.href] : []));
    expect(hrefs('cookies')).toContain('/privacy-policy');
    expect(hrefs('terms')).toContain('/privacy-policy');
    expect(hrefs('privacy')).toContain('/cookie-policy');
  });
});
