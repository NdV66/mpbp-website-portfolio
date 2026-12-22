import type { ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import { Container } from '../Container';
import { Logo } from '../Logo';
import styles from './Footer.module.css';

export interface FooterItem {
  label: string;
  /** Without `href` the item is plain text (an address, opening hours). */
  href?: string;
  /** Open in a new tab, with a safe `rel`. For links to other sites. */
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  items: readonly FooterItem[];
  /**
   * Short list (Services, Contact). On phones compact columns sit side by side, above the
   * wider ones (addresses), which take the full width.
   */
  compact?: boolean;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  logo: { name: string; tagline: string; href: string };
  /** Short company description under the logo. */
  description: string;
  columns: readonly FooterColumn[];
  /** Copyright and company registration line. */
  legal: string;
  legalLinks: readonly FooterLink[];
  /** Slot after the legal links, e.g. the language switch. */
  extra?: ReactNode;
  className?: string;
}

function renderItem(item: FooterItem) {
  if (!item.href) return item.label;
  return (
    <a
      href={item.href}
      className={styles.link}
      {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {item.label}
    </a>
  );
}

/** Site footer on the dark navy background (Figma 25:325 desktop, 27:466 mobile). */
export function Footer({
  logo,
  description,
  columns,
  legal,
  legalLinks,
  extra,
  className,
}: FooterProps) {
  return (
    <footer className={classNames(styles.footer, className)}>
      <Container className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo theme="dark" href={logo.href} name={logo.name} tagline={logo.tagline} />
            <p className={styles.description}>{description}</p>
          </div>
          <div className={styles.columns}>
            {columns.map((column) => (
              <div
                key={column.heading}
                className={classNames(styles.column, column.compact && styles.compact)}
              >
                <h2 className={styles.heading}>{column.heading}</h2>
                <ul className={styles.list}>
                  {column.items.map((item) => (
                    <li key={`${item.label}-${item.href ?? ''}`} className={styles.item}>
                      {renderItem(item)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.legalRow}>
          <p className={styles.legal}>{legal}</p>
          <div className={styles.legalLinks}>
            <ul className={styles.linkList}>
              {legalLinks.map((link) => (
                <li key={link.href} className={styles.legalItem}>
                  <a href={link.href} className={styles.link}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            {extra}
          </div>
        </div>
      </Container>
    </footer>
  );
}
