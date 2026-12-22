import { useState, type ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './FilterChips.module.css';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterChipsProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue'
> {
  options: readonly FilterOption[];
  /** Accessible name of the group, e.g. "Filter projects by type". */
  label: string;
  /** Selected value when controlled. */
  value?: string;
  /** Initially selected value when uncontrolled. Defaults to the first option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/**
 * Single-choice filter: a group of toggle buttons (`aria-pressed`) shaped as pills.
 * Works controlled (`value`) or uncontrolled (`defaultValue`). Scrolls horizontally on
 * narrow screens, wraps on wide ones (Figma "Filters", 24:169 and 27:304).
 */
export function FilterChips({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: FilterChipsProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? internal;

  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div role="group" aria-label={label} className={classNames(styles.chips, className)} {...rest}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === selected}
          className={styles.chip}
          onClick={() => {
            select(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
