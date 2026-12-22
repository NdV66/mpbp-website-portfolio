import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Photo, type PhotoSource } from '../Photo';
import styles from './ServiceCard.module.css';

export type ServiceCardImage = PhotoSource;

export interface ServiceCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  title: string;
  description: string;
  /** Real photo. Without it the grey placeholder is shown, described by `photoCaption`. */
  image?: ServiceCardImage;
  /** Placeholder caption, e.g. "Photo — staircase". Used until the client supplies photos. */
  photoCaption: string;
  headingLevel?: 3 | 4;
}

/** Compact card for one of the other services (Figma "Service card" 22:39). */
export function ServiceCard({
  title,
  description,
  image,
  photoCaption,
  headingLevel = 3,
  className,
  ...rest
}: ServiceCardProps) {
  const photoClass = classNames(styles.photo);
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <div className={classNames(styles.card, className)} {...rest}>
      {image ? (
        <Photo {...image} ratio="auto" radius="lg" className={photoClass} />
      ) : (
        <Photo caption={photoCaption} ratio="auto" radius="lg" className={photoClass} />
      )}
      <div className={styles.text}>
        <Heading className={styles.title}>{title}</Heading>
        <p className={styles.description}>{description}</p>
      </div>
    </div>
  );
}
