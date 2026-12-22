import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import styles from './Icon.module.css';
import { iconDefinitions, type IconName, type IconSize } from './icons';

export interface IconProps extends Omit<ComponentPropsWithoutRef<'svg'>, 'children'> {
  name: IconName;
  /** Defaults to the icon's natural size from the design. */
  size?: IconSize;
  /**
   * Accessible name. Omit for decorative icons (the default): they are hidden from
   * assistive technology. Provide it only when the icon carries meaning on its own.
   */
  label?: string;
}

/** Stroke icon that inherits the current text color. */
export function Icon({ name, size, label, className, ...rest }: IconProps) {
  const definition = iconDefinitions[name];
  return (
    <svg
      viewBox={definition.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={definition.strokeWidth}
      className={classNames(styles.icon, styles[size ?? definition.size], className)}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      focusable="false"
      {...rest}
    >
      {definition.paths.map((path) => (
        <path
          key={path.d}
          d={path.d}
          strokeLinecap={'strokeLinecap' in path ? path.strokeLinecap : undefined}
          strokeLinejoin={'strokeLinejoin' in path ? path.strokeLinejoin : undefined}
        />
      ))}
    </svg>
  );
}
