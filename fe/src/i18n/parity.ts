import type { PluralForms } from './types';

type Leaf = string | PluralForms;
type Flat = Map<string, Leaf>;

function isPlural(value: unknown): value is PluralForms {
  return typeof value === 'object' && value !== null && 'other' in value;
}

/** Flattens a nested dictionary into `dotted.path -> message`. */
export function flattenDictionary(dictionary: object, prefix = ''): Flat {
  const flat: Flat = new Map();
  for (const [key, value] of Object.entries(dictionary as Record<string, unknown>)) {
    const path = `${prefix}${key}`;
    if (typeof value === 'string' || isPlural(value)) flat.set(path, value);
    else if (typeof value === 'object' && value !== null) {
      for (const [nestedPath, nested] of flattenDictionary(value, `${path}.`)) {
        flat.set(nestedPath, nested);
      }
    }
  }
  return flat;
}

const placeholders = (message: string): string[] =>
  [...message.matchAll(/\{(\w+)\}/g)].map(([, name]) => name ?? '').sort();

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

/** All message strings of a leaf (one for a string, one per form for a plural). */
export const messagesOf = (leaf: Leaf): string[] =>
  typeof leaf === 'string'
    ? [leaf]
    : PLURAL_CATEGORIES.map((category) => leaf[category]).filter(
        (message): message is string => message !== undefined,
      );

/**
 * Compares a locale against the reference (English) and lists every problem:
 * missing or extra keys, empty messages, placeholder mismatches, and plural messages that
 * lack a form required by the locale's plural rules. An empty array means the locale is OK.
 */
export function findDictionaryIssues(
  reference: object,
  candidate: object,
  locale: string,
): string[] {
  const issues: string[] = [];
  const referenceFlat = flattenDictionary(reference);
  const candidateFlat = flattenDictionary(candidate);
  const requiredForms = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;

  for (const [key, expected] of referenceFlat) {
    const actual = candidateFlat.get(key);
    if (actual === undefined) {
      issues.push(`missing key: ${key}`);
      continue;
    }
    if (isPlural(expected) !== isPlural(actual)) {
      issues.push(`type mismatch (string vs plural): ${key}`);
      continue;
    }
    if (messagesOf(actual).some((message) => message.trim() === '')) {
      issues.push(`empty message: ${key}`);
    }
    if (isPlural(actual)) {
      const missing = requiredForms.filter((form) => !actual[form]);
      if (missing.length > 0) issues.push(`plural form(s) ${missing.join(', ')} missing: ${key}`);
    }
    const expectedParams = new Set(messagesOf(expected).flatMap(placeholders));
    const actualParams = new Set(messagesOf(actual).flatMap(placeholders));
    for (const param of expectedParams) {
      if (!actualParams.has(param)) issues.push(`placeholder {${param}} missing: ${key}`);
    }
    for (const param of actualParams) {
      if (!expectedParams.has(param)) issues.push(`unknown placeholder {${param}}: ${key}`);
    }
  }

  for (const key of candidateFlat.keys()) {
    if (!referenceFlat.has(key)) issues.push(`extra key: ${key}`);
  }

  return issues;
}
