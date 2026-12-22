import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './Logo.module.css';

/**
 * Simplified Georgian double door (Figma 37:438). Outline strokes follow `currentColor`;
 * the threshold is always brick. Decorative: the wordmark carries the name.
 */
export function DoorMark({ className, ...rest }: ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 30 41"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      focusable="false"
      className={classNames(styles.mark, className)}
      {...rest}
    >
      <path
        d="M1.5625 37.8939V14.9091C1.5625 11.3668 2.97823 7.96968 5.49825 5.46493C8.01827 2.96018 11.4362 1.55303 15 1.55303C18.5638 1.55303 21.9817 2.96018 24.5017 5.46493C27.0218 7.96968 28.4375 11.3668 28.4375 14.9091V37.8939"
        strokeWidth={3}
      />
      <path d="M1.5625 14.9091H28.4375" strokeWidth={2.5} />
      <path d="M15 14.2879V2.48485M24.0625 5.90152L15 14.2879L5.9375 5.90152" strokeWidth={1.5} />
      <path d="M15 15.5303V37.8939" strokeWidth={2} />
      <path d="M5.46875 19.1023H11.4062V34.322H5.46875V19.1023Z" strokeWidth={1.5} />
      <path d="M18.5938 19.1023H24.5312V34.322H18.5938V19.1023Z" strokeWidth={1.5} />
      <path d="M30 37.8939H0V40.3788H30V37.8939Z" stroke="none" className={styles.threshold} />
    </svg>
  );
}
