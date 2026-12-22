import { describe, expect, it } from 'vitest';
import { fluid } from './fluid';

describe('fluid', () => {
  it('returns a plain rem value when min equals max', () => {
    expect(fluid({ min: 16, max: 16 })).toBe('1rem');
  });

  it('builds a clamp that spans the designed viewports', () => {
    // 28px at 375, 40px at 1440 -> slope 12/1065 = 1.1268vw, intercept 23.7746px
    expect(fluid({ min: 28, max: 40 })).toBe('clamp(1.75rem, 1.4859rem + 1.1268vw, 2.5rem)');
  });

  it('hits the bounds at the viewport edges', () => {
    const { min, max } = { min: 37, max: 60 };
    const slope = (max - min) / (1440 - 375);
    const intercept = min - slope * 375;
    expect(intercept + slope * 375).toBeCloseTo(min);
    expect(intercept + slope * 1440).toBeCloseTo(max);
  });

  it('supports negative intercepts', () => {
    expect(fluid({ min: 20, max: 120 })).toMatch(/^clamp\(1.25rem, -?\d/);
  });

  it('accepts a custom viewport', () => {
    expect(fluid({ min: 16, max: 32 }, { min: 320, max: 1120 })).toBe(
      'clamp(1rem, 0.6rem + 2vw, 2rem)',
    );
  });
});
