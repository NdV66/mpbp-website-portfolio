import type { en } from './locales/en';

/** Plural forms of one message. `other` is mandatory; the rest depend on the language. */
export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/** Replaces literal strings with `string` and plural objects with `PluralForms`. */
type Widen<T> = T extends string
  ? string
  : T extends { other: string }
    ? PluralForms
    : { [K in keyof T]: Widen<T[K]> };

/** The shape every locale file must have. Derived from the English dictionary. */
export type Dictionary = Widen<typeof en>;

type LeafKeys<T, Leaf, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | PluralForms
    ? T[K] extends Leaf
      ? `${Prefix}${K}`
      : never
    : LeafKeys<T[K], Leaf, `${Prefix}${K}.`>;
}[keyof T & string];

/** Dotted paths of plain string messages, e.g. `hero.title`. */
export type StringKey<D> = LeafKeys<D, string>;

/** Dotted paths of plural messages. */
export type PluralKey<D> = LeafKeys<D, PluralForms>;

export type TranslationKey<D = Dictionary> = StringKey<D> | PluralKey<D>;

export type Params = Readonly<Record<string, string | number>>;

/** `t('hero.title')`, `t('greeting', { name })`, `t('projects.count', { count: 3 })`. */
export interface Translator<D = Dictionary> {
  (key: StringKey<D>, params?: Params): string;
  (key: PluralKey<D>, params: Params & { count: number }): string;
}
