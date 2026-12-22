import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './StepCard.module.css';

export interface StepCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** Step number as shown, e.g. "01". Decorative, the order is conveyed by the surrounding list. */
  number: string;
  title: string;
  body: string;
  /** Heading level of the title; sections pick the one that fits the outline. */
  headingLevel?: 3 | 4;
}

/** One step of the "How we work" process (Figma "Step card" 22:35). */
export function StepCard({
  number,
  title,
  body,
  headingLevel = 3,
  className,
  ...rest
}: StepCardProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <div className={classNames(styles.card, className)} {...rest}>
      <p className={styles.number} aria-hidden="true">
        {number}
      </p>
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.body}>{body}</p>
    </div>
  );
}
