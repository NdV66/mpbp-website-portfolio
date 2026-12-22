import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './Container.module.css';

export type ContainerProps = ComponentPropsWithoutRef<'div'>;

/** Centres content in the page column: max width from tokens, fluid side gutters. */
export function Container({ className, ...rest }: ContainerProps) {
  return <div className={classNames(styles.container, className)} {...rest} />;
}
