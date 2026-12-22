import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import control from '../Field/control.module.css';
import { Icon } from '../Icon';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<ComponentPropsWithoutRef<'select'>, 'children'> {
  options: readonly SelectOption[];
  /** Text of the empty first option, e.g. "Choose a service". Without it there is no empty choice. */
  placeholder?: string;
}

/** Native select with the designed chevron. Keeps the platform picker (best on phones). */
export function Select({ options, placeholder, className, ...rest }: SelectProps) {
  return (
    <span className={styles.wrapper}>
      <select className={classNames(control['control'], styles.select, className)} {...rest}>
        {/* Empty value: `required` makes the browser reject it, so no `disabled` is needed. */}
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevron" className={styles.chevron} />
    </span>
  );
}
