/** The visitor's answer about analytics cookies. */
export type ConsentChoice = 'granted' | 'denied';

/** Where the answer is kept: this browser only, never sent anywhere. */
export const CONSENT_STORAGE_KEY = 'mpbp-analytics-consent';

/** After this long the question is asked again. */
export const CONSENT_MAX_AGE_DAYS = 365;

/** Fired on `window` after the answer changes, so every part of the page can follow it. */
export const CONSENT_CHANGED_EVENT = 'mpbp:consent-changed';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The bit of `Storage` we use; the real one can be missing or throw (private windows). */
export type ConsentStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): ConsentStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** The saved answer, or `null` when there is none, it is too old or it cannot be read. */
export function readConsent(
  now: number = Date.now(),
  storage: ConsentStorage | null = defaultStorage(),
): ConsentChoice | null {
  try {
    const raw = storage?.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { choice?: unknown; at?: unknown };
    if (saved.choice !== 'granted' && saved.choice !== 'denied') return null;
    if (typeof saved.at !== 'number' || now - saved.at > CONSENT_MAX_AGE_DAYS * DAY_MS) return null;
    return saved.choice;
  } catch {
    return null;
  }
}

/** Remembers the answer. Returns false when the browser would not keep it. */
export function saveConsent(
  choice: ConsentChoice,
  now: number = Date.now(),
  storage: ConsentStorage | null = defaultStorage(),
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice, at: now }));
    return true;
  } catch {
    return false;
  }
}

/** Forgets the answer, so the question is asked again. */
export function clearConsent(storage: ConsentStorage | null = defaultStorage()): void {
  try {
    storage?.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Nothing to forget if the browser keeps nothing.
  }
}
