import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import styles from './SectionHead.module.css';

export interface SectionHeadProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** Small uppercase label above the title, e.g. "Our speciality". */
  eyebrow?: string;
  title: string;
  /**
   * Intro paragraph: next to the title on wide screens, below it on narrow ones. Usually a string;
   * a node lets a section supply two lengths of the same copy.
   */
  lead?: ReactNode;
  /**
   * Extra class for the lead paragraph, e.g. to hide it on phones. It may set
   * `--section-lead-basis` to change the lead's preferred width (default 520px).
   */
  leadClassName?: string;
  /** Extra class for the right-hand content wrapper, e.g. to hide it on phones. */
  asideClassName?: string;
  /**
   * Extra content on the right (a text link, filter chips). Wraps below the title when narrow.
   * Passed as children, not a prop, so Astro pages can put hydrated islands inside it.
   */
  children?: ReactNode;
  /** Heading level of the title. Pages own the h1, so sections use 2 (default) or 3. */
  headingLevel?: 2 | 3;
  /** Id of the heading, so the section can reference it with `aria-labelledby`. */
  titleId?: string;
}

/** Section introduction: eyebrow, heading, and optional lead or aside (Figma "Section head"). */
export function SectionHead({
  eyebrow,
  title,
  lead,
  leadClassName,
  asideClassName,
  children,
  headingLevel = 2,
  titleId,
  className,
  ...rest
}: SectionHeadProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className={classNames(styles.head, className)} {...rest}>
      <div className={styles.titleBlock}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <Heading id={titleId} className={styles.title}>
          {title}
        </Heading>
      </div>
      {lead && <p className={classNames(styles.lead, leadClassName)}>{lead}</p>}
      {children && <div className={classNames(styles.aside, asideClassName)}>{children}</div>}
    </div>
  );
}
