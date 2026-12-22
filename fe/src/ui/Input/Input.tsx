import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import control from '../Field/control.module.css';

export type InputProps = ComponentPropsWithoutRef<'input'>;

/** Single-line text field (Figma "Input"). Use inside `Field` to get label, hint and error. */
export function Input({ className, type = 'text', ...rest }: InputProps) {
  return <input type={type} className={classNames(control['control'], className)} {...rest} />;
}
