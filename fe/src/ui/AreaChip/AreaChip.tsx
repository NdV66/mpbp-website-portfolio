import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './AreaChip.module.css';

export type AreaChipProps = ComponentPropsWithoutRef<'span'>;

/** Small tag for a county or area we cover (Figma "Area chip", 22:66, without its map pin). */
export function AreaChip({ className, children, ...rest }: AreaChipProps) {
  return (
    <span className={classNames(styles.chip, className)} {...rest}>
      {children}
    </span>
  );
}
