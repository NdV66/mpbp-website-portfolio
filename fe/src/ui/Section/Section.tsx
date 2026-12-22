import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Container } from '../Container';
import styles from './Section.module.css';

export type SectionTone = 'cream' | 'stone' | 'paper' | 'dark';

export interface SectionProps extends ComponentPropsWithoutRef<'section'> {
  /** Background and text colors of the full-width band. */
  tone?: SectionTone;
  /** Wrap children in a Container. Turn off for full-bleed content (e.g. carousels). */
  contained?: boolean;
}

/** Full-width page band with token-based vertical padding and a background tone. */
export function Section({
  tone = 'cream',
  contained = true,
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section className={classNames(styles.section, styles[tone], className)} {...rest}>
      {contained ? <Container>{children}</Container> : children}
    </section>
  );
}
