import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon } from '../Icon';
import styles from './TrustItem.module.css';

export type TrustItemProps = ComponentPropsWithoutRef<'div'>;

/** One reassurance point with a check badge, e.g. "30+ years' experience" (Figma 22:29). */
export function TrustItem({ className, children, ...rest }: TrustItemProps) {
  return (
    <div className={classNames(styles.item, className)} {...rest}>
      <span className={styles.badge}>
        <Icon name="check" />
      </span>
      <span className={styles.text}>{children}</span>
    </div>
  );
}
