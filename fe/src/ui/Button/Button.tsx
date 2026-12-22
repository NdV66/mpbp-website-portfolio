import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import { Icon, type IconName } from '../Icon';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'light' | 'whatsapp';

interface ButtonOwnProps {
  /** Visual style. Matches the Figma component variants. */
  variant?: ButtonVariant;
  /**
   * Leading icon. The WhatsApp variant shows the WhatsApp icon by default;
   * pass `null` to hide it or an icon name to override.
   */
  icon?: IconName | null;
  /** Stretch to the full width of the container (used on mobile). */
  fullWidth?: boolean;
  children: ReactNode;
}

export type ButtonAsButton = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof ButtonOwnProps> & { href?: undefined };

export type ButtonAsLink = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof ButtonOwnProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function resolveIcon(variant: ButtonVariant, icon: IconName | null | undefined): IconName | null {
  if (icon !== undefined) return icon;
  return variant === 'whatsapp' ? 'whatsapp' : null;
}

function buttonClassName(
  variant: ButtonVariant,
  fullWidth: boolean,
  className: string | undefined,
): string {
  return classNames(styles.button, styles[variant], fullWidth && styles.fullWidth, className);
}

/**
 * Call-to-action. Renders a `<button>` by default and an `<a>` when `href` is given
 * (use links for navigation, buttons for actions). `disabled` applies to buttons only.
 */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant = 'primary', icon, fullWidth = false, className, children, ...anchor } = props;
    const iconName = resolveIcon(variant, icon);
    return (
      <a className={buttonClassName(variant, fullWidth, className)} {...anchor}>
        {iconName && <Icon name={iconName} className={styles.icon} />}
        {children}
      </a>
    );
  }

  const {
    variant = 'primary',
    icon,
    fullWidth = false,
    className,
    children,
    type = 'button',
    ...button
  } = props;
  const iconName = resolveIcon(variant, icon);
  return (
    <button type={type} className={buttonClassName(variant, fullWidth, className)} {...button}>
      {iconName && <Icon name={iconName} className={styles.icon} />}
      {children}
    </button>
  );
}
