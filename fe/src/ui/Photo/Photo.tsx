import type { ComponentPropsWithoutRef, CSSProperties } from 'react';
import { classNames } from '@lib/classNames';
import type { RadiusToken } from '@styles/tokens';
import { Icon } from '../Icon';
import styles from './Photo.module.css';

interface PhotoOwnProps {
  /** CSS aspect ratio of the frame, e.g. `4 / 3` (default) or `5 / 4`. */
  ratio?: string;
  /** Corner radius, from the radius tokens. Defaults to square corners. */
  radius?: RadiusToken | 'none';
}

/** Grey placeholder shown until the client supplies the real photo. */
export type PhotoPlaceholderProps = PhotoOwnProps &
  Omit<ComponentPropsWithoutRef<'div'>, keyof PhotoOwnProps | 'children'> & {
    /** Describes the photo the client has to supply, e.g. "Photo — timber sash window". */
    caption: string;
    src?: undefined;
  };

/** What a section hands to a photo frame: the image, its sizes and how to crop it. */
export interface PhotoSource {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  /** CSS `object-position`: the part that stays in view when the frame crops. */
  position?: string;
}

/** A real photo. `alt` is required: use `""` only for purely decorative images. */
export type PhotoImageProps = PhotoOwnProps &
  Omit<ComponentPropsWithoutRef<'img'>, keyof PhotoOwnProps | 'className'> & {
    src: string;
    alt: string;
    className?: string;
    position?: string;
  };

export type PhotoProps = PhotoPlaceholderProps | PhotoImageProps;

function frameStyle(ratio: string, radius: PhotoOwnProps['radius']): CSSProperties {
  return {
    aspectRatio: ratio,
    '--photo-radius': radius === 'none' ? '0' : `var(--radius-${radius})`,
  } as CSSProperties;
}

/**
 * Photo frame with a fixed aspect ratio (no layout shift while loading).
 * Without `src` it renders the grey placeholder with a caption describing the needed photo;
 * with `src` it renders a lazy-loaded, cover-fitted image.
 */
export function Photo(props: PhotoProps) {
  if (props.src !== undefined) {
    const {
      ratio = '4 / 3',
      radius = 'none',
      className,
      alt,
      loading = 'lazy',
      position,
      style,
      ...image
    } = props;
    return (
      <div className={classNames(styles.photo, className)} style={frameStyle(ratio, radius)}>
        <img
          className={styles.image}
          alt={alt}
          loading={loading}
          decoding="async"
          style={position === undefined ? style : { ...style, objectPosition: position }}
          {...image}
        />
      </div>
    );
  }

  const { ratio = '4 / 3', radius = 'none', className, caption, style, ...placeholder } = props;
  return (
    <div
      className={classNames(styles.photo, styles.placeholder, className)}
      style={{ ...frameStyle(ratio, radius), ...style }}
      {...placeholder}
    >
      <span className={styles.caption}>
        <Icon name="camera" className={styles.captionIcon} />
        {caption}
      </span>
    </div>
  );
}
