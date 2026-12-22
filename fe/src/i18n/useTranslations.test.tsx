import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getTranslator } from './getTranslator';
import { useTranslations } from './useTranslations';

describe('getTranslator', () => {
  it('translates real keys', () => {
    expect(getTranslator('en')('site.name')).toBe('MPBP Bespoke Joinery');
  });

  it('falls back to the default locale for unknown input', () => {
    expect(getTranslator('xx')('site.name')).toBe('MPBP Bespoke Joinery');
    expect(getTranslator(undefined)('site.name')).toBe('MPBP Bespoke Joinery');
  });
});

describe('useTranslations', () => {
  it('returns a working translator', () => {
    const { result } = renderHook(() => useTranslations('en'));
    expect(result.current('hero.title')).toBe('Bespoke Timber Windows & Doors, Made to Last');
  });

  it('keeps the same translator between renders for the same locale', () => {
    const { result, rerender } = renderHook(({ locale }) => useTranslations(locale), {
      initialProps: { locale: 'en' },
    });
    const first = result.current;
    rerender({ locale: 'en' });
    expect(result.current).toBe(first);
  });
});
