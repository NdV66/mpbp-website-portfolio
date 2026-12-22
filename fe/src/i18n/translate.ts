import type { Params, PluralForms, Translator } from './types';

const PLACEHOLDER = /\{(\w+)\}/g;

function interpolate(template: string, params: Params | undefined, key: string): string {
  return template.replace(PLACEHOLDER, (_match, name: string) => {
    const value = params?.[name];
    if (value === undefined) {
      throw new Error(`i18n: missing param "${name}" for key "${key}"`);
    }
    return String(value);
  });
}

function isPluralForms(value: unknown): value is PluralForms {
  return typeof value === 'object' && value !== null && 'other' in value;
}

function lookup(dictionary: object, key: string): unknown {
  let node: unknown = dictionary;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/**
 * Creates a translator bound to one dictionary and locale. Fails loudly (throws) on a
 * missing key or parameter, so a static build breaks instead of shipping broken copy.
 */
export function createTranslator<D extends object>(dictionary: D, locale: string): Translator<D> {
  const pluralRules = new Intl.PluralRules(locale);

  const translate = (key: string, params?: Params): string => {
    const entry = lookup(dictionary, key);

    if (typeof entry === 'string') return interpolate(entry, params, key);

    if (isPluralForms(entry)) {
      const count = params?.['count'];
      if (typeof count !== 'number') {
        throw new Error(`i18n: key "${key}" is plural and needs a numeric "count" param`);
      }
      const form = entry[pluralRules.select(count)] ?? entry.other;
      return interpolate(form, params, key);
    }

    throw new Error(`i18n: missing translation "${key}" for locale "${locale}"`);
  };

  return translate;
}
