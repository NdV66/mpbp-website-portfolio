import type { ComponentPropsWithoutRef, CSSProperties, ElementType } from 'react';
import { classNames } from '@lib/classNames';
import { spaceVar, type SpaceToken } from '@styles/tokens';
import styles from './Stack.module.css';

type StackElement = 'div' | 'ul' | 'ol' | 'article' | 'header' | 'footer' | 'nav';

export interface StackProps extends ComponentPropsWithoutRef<'div'> {
  /** Element to render; use `ul`/`ol` for real lists. */
  as?: StackElement;
  /** Gap between children, as a spacing token step. */
  gap?: SpaceToken;
}

/** Vertical flow layout: children stacked with a consistent token-based gap. */
export function Stack({ as = 'div', gap = 4, className, style, ...rest }: StackProps) {
  // Every allowed element accepts the div props we forward; TS cannot narrow a union of tags here.
  const Element = as as ElementType<ComponentPropsWithoutRef<'div'>>;
  const gapStyle = { '--stack-gap': spaceVar(gap), ...style } as CSSProperties;
  return <Element className={classNames(styles.stack, className)} style={gapStyle} {...rest} />;
}
