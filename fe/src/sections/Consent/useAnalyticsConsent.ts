import { useCallback, useEffect, useState } from 'react';
import { startAnalytics, stopAnalytics } from '@lib/analytics';
import { CONSENT_CHANGED_EVENT, readConsent, saveConsent, type ConsentChoice } from '@lib/consent';

/** `undefined` until the saved answer has been read (it is only known in the browser). */
export type ConsentState = ConsentChoice | null | undefined;

/**
 * The visitor's answer about analytics cookies, and the two ways to change it. A "yes" starts
 * Google Analytics, on this page and on later ones; a "no" stops it and removes its cookies. Every
 * island on the page follows the same answer, and so does another tab.
 */
export function useAnalyticsConsent(measurementId: string) {
  const [choice, setChoice] = useState<ConsentState>(undefined);

  useEffect(() => {
    const sync = () => {
      setChoice(readConsent());
    };
    sync();
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (choice === 'granted') startAnalytics(measurementId);
    else if (choice === 'denied') stopAnalytics(measurementId);
  }, [choice, measurementId]);

  const decide = useCallback((answer: ConsentChoice) => {
    // If the browser will not keep the answer it still holds for this page view.
    saveConsent(answer);
    setChoice(answer);
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
  }, []);

  return {
    choice,
    accept: useCallback(() => {
      decide('granted');
    }, [decide]),
    reject: useCallback(() => {
      decide('denied');
    }, [decide]),
  };
}
