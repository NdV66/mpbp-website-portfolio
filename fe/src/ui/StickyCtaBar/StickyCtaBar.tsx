import { classNames } from '@lib/classNames';
import { Button } from '../Button';
import { Icon } from '../Icon';
import styles from './StickyCtaBar.module.css';

interface BarLink {
  /** Accessible name of the icon-only link, or the visible label of the main button. */
  label: string;
  href: string;
}

export interface StickyCtaBarProps {
  /** Landmark name, e.g. "Quick contact". */
  label: string;
  whatsapp: BarLink;
  /** Left out until the business has a real phone number. */
  call?: BarLink | undefined;
  /** The main button, e.g. "Book a free visit". */
  cta: BarLink;
  className?: string;
}

/**
 * Bar stuck to the bottom of the screen on phones and tablets (Figma 27:496): WhatsApp and phone
 * icon links next to the main button. Place it as the last child of `<body>`: it uses
 * `position: sticky`, so it stays in view while scrolling and still leaves room at the page end
 * (the footer is never covered). Hidden from the `xl` breakpoint, where the header carries the CTA.
 */
export function StickyCtaBar({ label, whatsapp, call, cta, className }: StickyCtaBarProps) {
  return (
    <aside aria-label={label} className={classNames(styles.bar, className)}>
      <a
        className={classNames(styles.iconLink, styles.whatsapp)}
        href={whatsapp.href}
        aria-label={whatsapp.label}
      >
        <Icon name="whatsapp" />
      </a>
      {call && (
        <a className={styles.iconLink} href={call.href} aria-label={call.label}>
          <Icon name="phone" />
        </a>
      )}
      <Button href={cta.href} className={styles.cta}>
        {cta.label}
      </Button>
    </aside>
  );
}
