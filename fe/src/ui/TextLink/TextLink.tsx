import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon, type IconName } from '../Icon';
import styles from './TextLink.module.css';

export interface TextLinkProps extends ComponentPropsWithoutRef<'a'> {
  href: string;
  /** Trailing icon. Defaults to the arrow from the design; pass `null` for none. */
  icon?: IconName | null;
}

/** Inline call to action: label plus arrow (Figma: Text link, node 22:18). */
export function TextLink({
  icon = 'arrow',
  className,
  children,
  target,
  rel,
  ...rest
}: TextLinkProps) {
  // Links that open a new tab must not leak the opener.
  const safeRel = target === '_blank' ? (rel ?? 'noopener noreferrer') : rel;
  return (
    <a className={classNames(styles.link, className)} target={target} rel={safeRel} {...rest}>
      <span className={styles.label}>{children}</span>
      {icon && <Icon name={icon} className={styles.icon} />}
    </a>
  );
}
