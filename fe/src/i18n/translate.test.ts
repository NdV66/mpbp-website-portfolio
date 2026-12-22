import { describe, expect, it } from 'vitest';
import { createTranslator } from './translate';

const en = {
  title: 'Hello',
  greeting: 'Hello, {name}!',
  twoParams: '{count} of {total}',
  nested: { deep: { label: 'Deep' } },
  projects: {
    count: { one: '{count} project', other: '{count} projects' },
  },
};

// Polish has four plural forms: a good stress test for the plural logic.
const pl = {
  ...en,
  projects: {
    count: {
      one: '{count} projekt',
      few: '{count} projekty',
      many: '{count} projektów',
      other: '{count} projektu',
    },
  },
};

describe('createTranslator', () => {
  const t = createTranslator(en, 'en');

  it('returns plain messages', () => {
    expect(t('title')).toBe('Hello');
  });

  it('resolves nested keys', () => {
    expect(t('nested.deep.label')).toBe('Deep');
  });

  it('interpolates params', () => {
    expect(t('greeting', { name: 'Ada' })).toBe('Hello, Ada!');
    expect(t('twoParams', { count: 2, total: 5 })).toBe('2 of 5');
  });

  it('throws on a missing param', () => {
    expect(() => t('greeting')).toThrow(/missing param "name"/);
  });

  it('throws on an unknown key', () => {
    // @ts-expect-error deliberately passing a key that does not exist
    expect(() => t('does.not.exist')).toThrow(/missing translation "does.not.exist"/);
  });

  it('throws when a branch (not a message) is requested', () => {
    // @ts-expect-error "nested" is a group, not a message
    expect(() => t('nested')).toThrow(/missing translation/);
  });

  describe('plurals (English)', () => {
    it('uses one/other', () => {
      expect(t('projects.count', { count: 1 })).toBe('1 project');
      expect(t('projects.count', { count: 0 })).toBe('0 projects');
      expect(t('projects.count', { count: 7 })).toBe('7 projects');
    });
  });

  describe('plurals (Polish rules)', () => {
    const tPl = createTranslator(pl, 'pl');

    it.each([
      [1, '1 projekt'],
      [2, '2 projekty'],
      [4, '4 projekty'],
      [5, '5 projektów'],
      [12, '12 projektów'],
      [22, '22 projekty'],
      [25, '25 projektów'],
      [1.5, '1.5 projektu'],
    ])('count %s -> %s', (count, expected) => {
      expect(tPl('projects.count', { count })).toBe(expected);
    });
  });

  it('falls back to "other" when a locale form is missing', () => {
    const partial = createTranslator({ items: { other: '{count} items' } }, 'en');
    expect(partial('items', { count: 1 })).toBe('1 items');
  });

  it('requires a numeric count for plural messages', () => {
    // @ts-expect-error count is mandatory for plural keys
    expect(() => t('projects.count', {})).toThrow(/needs a numeric "count"/);
    expect(() => t('projects.count', { count: '3' as unknown as number })).toThrow(
      /needs a numeric "count"/,
    );
  });
});
