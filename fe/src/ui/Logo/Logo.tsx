import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import { DoorMark } from './DoorMark';
import styles from './Logo.module.css';

export type LogoTheme = 'light' | 'dark';

interface LogoOwnProps {
  /** Brand name, large line of the wordmark. */
  name: string;
  /** Descriptor, small italic line of the wordmark. */
  tagline: string;
  /** `light` for light backgrounds, `dark` for navy ones. */
  theme?: LogoTheme;
}

export type LogoAsLink = LogoOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof LogoOwnProps> & { href: string };
export type LogoAsBlock = LogoOwnProps &
  Omit<ComponentPropsWithoutRef<'div'>, keyof LogoOwnProps> & { href?: undefined };

export type LogoProps = LogoAsLink | LogoAsBlock;

/**
 * Temporary wordmark logo (Figma 37:461): door mark + brand name + tagline.
 * Marked `data-logotype`: text that is part of a logo is exempt from contrast requirements
 * (WCAG 1.4.3), so automated checks can skip it.
 * Renders a link when `href` is given (header logo pointing home), otherwise a plain block.
 */
export function Logo(props: LogoProps) {
  if (props.href !== undefined) {
    const { name, tagline, theme = 'light', className, ...anchor } = props;
    return (
      <a className={classNames(styles.logo, styles[theme], className)} data-logotype="" {...anchor}>
        <LogoContent name={name} tagline={tagline} />
      </a>
    );
  }

  const { name, tagline, theme = 'light', className, ...block } = props;
  return (
    <div className={classNames(styles.logo, styles[theme], className)} data-logotype="" {...block}>
      <LogoContent name={name} tagline={tagline} />
    </div>
  );
}

function LogoContent({ name, tagline }: Pick<LogoOwnProps, 'name' | 'tagline'>) {
  return (
    <>
      <DoorMark />
      <span className={styles.wordmark}>
        <span className={styles.name}>{name}</span>
        {/* Keeps "name tagline" readable as one accessible name. */}{' '}
        <span className={styles.tagline}>{tagline}</span>
      </span>
    </>
  );
}
