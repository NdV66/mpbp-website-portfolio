import { describe, expect, it } from 'vitest';
import { locales } from './config';
import { dictionaries } from './locales';
import { en } from './locales/en';
import { findDictionaryIssues, flattenDictionary, messagesOf } from './parity';

describe('registered dictionaries', () => {
  it.each(locales)('%s is complete and consistent with English', (locale) => {
    expect(findDictionaryIssues(en, dictionaries[locale], locale)).toEqual([]);
  });

  it('has a dictionary for every configured locale', () => {
    expect(Object.keys(dictionaries).sort()).toEqual([...locales].sort());
  });

  it('has no empty English messages', () => {
    for (const [key, value] of flattenDictionary(en)) {
      expect(
        messagesOf(value).every((message) => message.trim() !== ''),
        key,
      ).toBe(true);
    }
  });
});

describe('findDictionaryIssues (the checker itself)', () => {
  const reference = {
    a: 'One {name}',
    group: { b: 'Two' },
    count: { one: '{count} item', other: '{count} items' },
  };

  it('accepts an identical dictionary', () => {
    expect(findDictionaryIssues(reference, structuredClone(reference), 'en')).toEqual([]);
  });

  it('reports missing and extra keys', () => {
    const candidate = { a: 'Jeden {name}', extra: 'x', count: reference.count };
    const issues = findDictionaryIssues(reference, candidate, 'en');
    expect(issues).toContain('missing key: group.b');
    expect(issues).toContain('extra key: extra');
  });

  it('reports empty messages', () => {
    const candidate = { ...reference, a: '  ' };
    expect(findDictionaryIssues(reference, candidate, 'en')).toContain('empty message: a');
  });

  it('reports placeholder mismatches', () => {
    const candidate = { ...reference, a: 'Jeden {who}' };
    const issues = findDictionaryIssues(reference, candidate, 'en');
    expect(issues).toContain('placeholder {name} missing: a');
    expect(issues).toContain('unknown placeholder {who}: a');
  });

  it('reports a string where a plural is expected', () => {
    const candidate = { ...reference, count: '{count}' };
    expect(findDictionaryIssues(reference, candidate, 'en')).toContain(
      'type mismatch (string vs plural): count',
    );
  });

  it('requires every plural form of the target language', () => {
    // Polish needs one, few, many and other.
    const candidate = {
      ...reference,
      count: { one: '{count} rzecz', other: '{count} rzeczy' },
    };
    const issues = findDictionaryIssues(reference, candidate, 'pl');
    expect(issues).toContain('plural form(s) few, many missing: count');
  });
});
