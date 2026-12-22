import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Icon } from '../Icon';
import { Photo, type PhotoSource } from '../Photo';
import { TextLink } from '../TextLink';
import styles from './FeatureCard.module.css';

export interface FeatureCardProps extends Omit<ComponentPropsWithoutRef<'article'>, 'title'> {
  title: string;
  description: string;
  /** Short selling points, each shown with a check mark. */
  features: readonly string[];
  link: { label: string; href: string };
  /** Real photo. Without it the grey placeholder is shown, described by `photoCaption`. */
  image?: PhotoSource;
  /** Placeholder caption, e.g. "Photo — timber sash windows". */
  photoCaption: string;
  headingLevel?: 2 | 3;
}

/** Large card for a main service: photo, text, feature list and a link (Figma 23:102). */
export function FeatureCard({
  title,
  description,
  features,
  link,
  image,
  photoCaption,
  headingLevel = 3,
  className,
  ...rest
}: FeatureCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={classNames(styles.card, className)} {...rest}>
      {image ? (
        <Photo {...image} ratio="var(--feature-photo-ratio)" />
      ) : (
        <Photo caption={photoCaption} ratio="var(--feature-photo-ratio)" />
      )}
      <div className={styles.body}>
        <Heading className={styles.title}>{title}</Heading>
        <p className={styles.description}>{description}</p>
        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature} className={styles.feature}>
              <Icon name="check" size="sm" className={styles.tick} />
              {feature}
            </li>
          ))}
        </ul>
        <TextLink href={link.href}>{link.label}</TextLink>
      </div>
    </article>
  );
}
