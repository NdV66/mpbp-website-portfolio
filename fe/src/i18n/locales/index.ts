import type { Locale } from '../config';
import type { Dictionary } from '../types';
import { en } from './en';

/**
 * Every supported locale must be registered here. `Record<Locale, Dictionary>` makes a
 * missing locale file, or a missing key inside one, a compile error.
 */
export const dictionaries: Record<Locale, Dictionary> = { en };
