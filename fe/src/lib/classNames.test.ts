import { describe, expect, it } from 'vitest';
import { classNames } from './classNames';

describe('classNames', () => {
  it('joins truthy values', () => {
    expect(classNames('a', 'b')).toBe('a b');
  });

  it('drops falsy values', () => {
    expect(classNames('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('returns an empty string when nothing is left', () => {
    expect(classNames(false, undefined)).toBe('');
  });
});
