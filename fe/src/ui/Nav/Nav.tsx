import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './Nav.module.css';

export interface NavItem {
  label: string;
  href: string;
}

export interface NavProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'aria-label' | 'children'> {
  /** Accessible name of the landmark, e.g. "Main". Translated by the caller. */
  label: string;
  items: readonly NavItem[];
  /** `row` for the desktop header, `column` for the mobile menu. */
  orientation?: 'row' | 'column';
  /** Called when a link is clicked (the mobile menu uses it to close itself). */
  onNavigate?: () => void;
}

/** List of in-page or site links inside a `<nav>` landmark (Figma header "Nav" 23:20). */
export function Nav({
  label,
  items,
  orientation = 'row',
  onNavigate,
  className,
  ...rest
}: NavProps) {
  return (
    <nav aria-label={label} className={classNames(styles.nav, className)} {...rest}>
      <ul className={classNames(styles.list, styles[orientation])}>
        {items.map((item) => (
          <li key={item.href} className={styles.item}>
            <a href={item.href} className={styles.link} onClick={onNavigate}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
