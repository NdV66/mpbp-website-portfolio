import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import control from '../Field/control.module.css';
import styles from './Textarea.module.css';

export type TextareaProps = ComponentPropsWithoutRef<'textarea'>;

/** Multi-line text field, 132px tall by default like the design. */
export function Textarea({ className, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={classNames(control['control'], styles.textarea, className)}
      {...rest}
    />
  );
}
