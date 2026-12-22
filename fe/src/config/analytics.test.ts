import { describe, expect, it } from 'vitest';
import { readMeasurementId } from './analytics';

describe('readMeasurementId', () => {
  it('returns a valid measurement ID', () => {
    expect(readMeasurementId({ PUBLIC_GA_MEASUREMENT_ID: 'G-ABC123XYZ9' })).toBe('G-ABC123XYZ9');
  });

  it('trims surrounding spaces', () => {
    expect(readMeasurementId({ PUBLIC_GA_MEASUREMENT_ID: '  G-ABC123XYZ9 ' })).toBe('G-ABC123XYZ9');
  });

  it.each([
    undefined,
    '',
    '   ',
    'UA-12345-1',
    'g-abc123xyz9',
    'G-',
    'G-ABC',
    'G-ABC123XYZ9ZZZ',
    true,
  ])('treats %j as no analytics', (value) => {
    expect(readMeasurementId({ PUBLIC_GA_MEASUREMENT_ID: value })).toBeUndefined();
  });

  it('ignores other variables', () => {
    expect(readMeasurementId({ SOMETHING_ELSE: 'G-ABC123XYZ9' })).toBeUndefined();
  });
});
