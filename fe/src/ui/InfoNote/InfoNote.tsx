import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon, type IconName } from '../Icon';
import styles from './InfoNote.module.css';

export interface InfoNoteProps extends ComponentPropsWithoutRef<'p'> {
  /** Leading icon, hidden from assistive technology. */
  icon?: IconName;
}

/** Small cream callout with an icon and one or two lines of text (Figma "Timing note" 24:128). */
export function InfoNote({ icon, className, children, ...rest }: InfoNoteProps) {
  return (
    <div className={classNames(styles.note, className)}>
      {icon && <Icon name={icon} className={styles.icon} />}
      <p className={styles.text} {...rest}>
        {children}
      </p>
    </div>
  );
}
