import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { Photo, type PhotoSource } from '../Photo';
import styles from './ProjectCard.module.css';

export type ProjectCardImage = PhotoSource;

export interface ProjectCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  title: string;
  /** Location and type, composed and translated by the caller, e.g. "Henley-on-Thames · Windows". */
  meta: string;
  image?: ProjectCardImage;
  /** Placeholder caption, e.g. "Photo — project". */
  photoCaption: string;
  headingLevel?: 3 | 4;
  /** Makes a real photo clickable. The label names the button, already translated. */
  enlarge?: { label: string; onClick: () => void };
}

/** Portfolio card: photo, project title and location (Figma "Project card" 22:49). */
export function ProjectCard({
  title,
  meta,
  image,
  photoCaption,
  headingLevel = 3,
  enlarge,
  className,
  ...rest
}: ProjectCardProps) {
  const photoClass = classNames(styles.photo);
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <div className={classNames(styles.card, className)} {...rest}>
      {image ? (
        <div className={styles.frame}>
          <Photo {...image} ratio="auto" radius="xl" className={photoClass} />
          {enlarge && (
            <button
              type="button"
              className={styles.enlarge}
              aria-label={enlarge.label}
              onClick={(event) => {
                // Safari does not focus a button that is clicked or tapped, so the enlarged view
                // would have nowhere to return focus to when it closes. Focus it ourselves.
                event.currentTarget.focus();
                enlarge.onClick();
              }}
            />
          )}
        </div>
      ) : (
        <Photo caption={photoCaption} ratio="auto" radius="xl" className={photoClass} />
      )}
      <div className={styles.text}>
        <Heading className={styles.title}>{title}</Heading>
        <p className={styles.meta}>{meta}</p>
      </div>
    </div>
  );
}
