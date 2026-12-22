import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon } from '../Icon';
import { Photo, type PhotoSource } from '../Photo';
import styles from './BeforeAfter.module.css';

export interface BeforeAfterProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  before: PhotoSource;
  after: PhotoSource;
  /** Words shown on the photos, already translated. */
  beforeLabel: string;
  afterLabel: string;
  /** Makes the pair clickable. The label names the button, already translated. */
  enlarge?: { label: string; onClick: () => void };
}

/** Two photos of one job side by side, labelled "before" and "after", also on phones. */
export function BeforeAfter({
  before,
  after,
  beforeLabel,
  afterLabel,
  enlarge,
  className,
  ...rest
}: BeforeAfterProps) {
  const pair = [
    { image: before, label: beforeLabel, labelClass: styles.label },
    { image: after, label: afterLabel, labelClass: classNames(styles.label, styles.labelAfter) },
  ];
  return (
    <div className={classNames(styles.pair, className)} {...rest}>
      {pair.map(({ image, label, labelClass }) => (
        <figure key={label} className={styles.figure}>
          <Photo {...image} ratio="4 / 5" radius="xl" />
          <figcaption className={labelClass}>{label}</figcaption>
        </figure>
      ))}
      {/* Decoration between the two photos: from the first to the second. */}
      <span className={styles.arrow} aria-hidden="true">
        <Icon name="arrow" />
      </span>
      {enlarge && (
        <button
          type="button"
          className={styles.enlarge}
          aria-label={enlarge.label}
          onClick={(event) => {
            // Safari does not focus a clicked button, so focus it: the enlarged view returns here.
            event.currentTarget.focus();
            enlarge.onClick();
          }}
        />
      )}
    </div>
  );
}
