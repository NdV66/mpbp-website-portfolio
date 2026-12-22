import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon, type IconName } from '../Icon';
import styles from './ContactCard.module.css';

export interface ContactCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  icon: IconName;
  /** Small caption above the value, e.g. "WhatsApp". */
  label: string;
  /** The number or address, e.g. "07700 900123". */
  value: string;
  /** Makes the whole card a link (`wa.me`, `tel:`, `mailto:`). Without it the card is plain text. */
  href?: string;
  /** Open the link in a new tab, with a safe `rel`. */
  external?: boolean;
}

/** One way to reach us: round icon, caption and value (Figma "Contact — WhatsApp" 25:296). */
export function ContactCard({
  icon,
  label,
  value,
  href,
  external,
  className,
  ...rest
}: ContactCardProps) {
  const content = (
    <>
      <span className={classNames(styles.badge, icon === 'whatsapp' && styles.whatsapp)}>
        <Icon name={icon} size="md" />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        {/* Keeps "caption value" readable as one accessible name. */}{' '}
        <span className={styles.value}>{value}</span>
      </span>
    </>
  );

  if (href) {
    return (
      <div className={classNames(styles.card, className)} {...rest}>
        <a
          href={href}
          className={classNames(styles.inner, styles.link)}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {content}
        </a>
      </div>
    );
  }
  return (
    <div className={classNames(styles.card, className)} {...rest}>
      <div className={styles.inner}>{content}</div>
    </div>
  );
}
