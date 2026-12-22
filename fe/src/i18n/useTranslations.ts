import { useMemo } from 'react';
import { getTranslator } from './getTranslator';
import type { Translator } from './types';

/**
 * Translator for React islands that need their own copy (menu, form). Pass the locale
 * down from the Astro page as a prop. Presentational library components should NOT call
 * this: they receive already translated strings via props.
 */
export function useTranslations(locale: string): Translator {
  return useMemo(() => getTranslator(locale), [locale]);
}
