import { describe, expect, it } from 'vitest';
import { defaultLocale, getLocalizedPath, isLocale, locales, resolveLocale } from './config';

describe('locale config', () => {
  it('includes the default locale', () => {
    expect(locales).toContain(defaultLocale);
  });

  it('isLocale accepts only supported locales', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('xx')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(42)).toBe(false);
  });

  it('resolveLocale falls back to the default', () => {
    expect(resolveLocale('en')).toBe('en');
    expect(resolveLocale('xx')).toBe(defaultLocale);
    expect(resolveLocale(undefined)).toBe(defaultLocale);
  });
});

describe('getLocalizedPath', () => {
  it('does not prefix the default locale', () => {
    expect(getLocalizedPath(defaultLocale)).toBe('/');
    expect(getLocalizedPath(defaultLocale, '/contact')).toBe('/contact');
    expect(getLocalizedPath(defaultLocale, 'contact')).toBe('/contact');
  });

  it('prefixes other locales', () => {
    const other = 'pl' as unknown as Parameters<typeof getLocalizedPath>[0];
    expect(getLocalizedPath(other)).toBe('/pl/');
    expect(getLocalizedPath(other, '/contact')).toBe('/pl/contact');
  });
});
