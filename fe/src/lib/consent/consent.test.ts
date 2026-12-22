import { describe, expect, it } from 'vitest';
import {
  CONSENT_MAX_AGE_DAYS,
  CONSENT_STORAGE_KEY,
  clearConsent,
  readConsent,
  saveConsent,
  type ConsentStorage,
} from './consent';

function memoryStorage(initial: Record<string, string> = {}): ConsentStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const NOW = Date.UTC(2026, 11, 7);
const DAY = 24 * 60 * 60 * 1000;

describe('consent storage', () => {
  it('has no answer at first', () => {
    expect(readConsent(NOW, memoryStorage())).toBeNull();
  });

  it.each(['granted', 'denied'] as const)('remembers %s', (choice) => {
    const storage = memoryStorage();
    expect(saveConsent(choice, NOW, storage)).toBe(true);
    expect(readConsent(NOW + DAY, storage)).toBe(choice);
  });

  it('asks again after the answer has aged out', () => {
    const storage = memoryStorage();
    saveConsent('granted', NOW, storage);
    expect(readConsent(NOW + CONSENT_MAX_AGE_DAYS * DAY, storage)).toBe('granted');
    expect(readConsent(NOW + (CONSENT_MAX_AGE_DAYS + 1) * DAY, storage)).toBeNull();
  });

  it.each([
    ['not JSON', 'yes'],
    ['an unknown choice', JSON.stringify({ choice: 'maybe', at: NOW })],
    ['no date', JSON.stringify({ choice: 'granted' })],
    ['a date that is not a number', JSON.stringify({ choice: 'granted', at: 'today' })],
  ])('treats %s as no answer', (_name, raw) => {
    expect(readConsent(NOW, memoryStorage({ [CONSENT_STORAGE_KEY]: raw }))).toBeNull();
  });

  it('forgets the answer', () => {
    const storage = memoryStorage();
    saveConsent('denied', NOW, storage);
    clearConsent(storage);
    expect(readConsent(NOW, storage)).toBeNull();
  });

  it('copes with a browser that refuses storage', () => {
    const broken: ConsentStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readConsent(NOW, broken)).toBeNull();
    expect(saveConsent('granted', NOW, broken)).toBe(false);
    expect(() => {
      clearConsent(broken);
    }).not.toThrow();
  });

  it('reports that nothing was saved when there is no storage at all', () => {
    expect(saveConsent('granted', NOW, null)).toBe(false);
  });
});
