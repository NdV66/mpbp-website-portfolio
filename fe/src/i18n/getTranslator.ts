import { resolveLocale } from './config';
import { dictionaries } from './locales';
import { createTranslator } from './translate';
import type { Translator } from './types';

/**
 * Translator for a locale. In Astro: `const t = getTranslator(Astro.currentLocale)`.
 * Unknown or missing locales fall back to the default one.
 */
export function getTranslator(locale?: string): Translator {
  const resolved = resolveLocale(locale);
  return createTranslator(dictionaries[resolved], resolved);
}
