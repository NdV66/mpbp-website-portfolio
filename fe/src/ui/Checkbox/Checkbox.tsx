import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import { Icon } from '../Icon';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children'
> {
  /** The label text. Clicking it toggles the box. Links are allowed (e.g. to a privacy policy). */
  children: ReactNode;
}

/** Native checkbox with the designed 20px box and a visible keyboard focus ring (Figma 25:288). */
export function Checkbox({ children, className, ...rest }: CheckboxProps) {
  return (
    <label className={classNames(styles.checkbox, className)}>
      <input type="checkbox" className={styles.input} {...rest} />
      <span className={styles.box} aria-hidden="true">
        <Icon name="check" size="xs" className={styles.tick} />
      </span>
      <span className={styles.text}>{children}</span>
    </label>
  );
}
