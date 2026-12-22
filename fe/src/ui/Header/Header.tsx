import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import { useFocusTrap } from '@lib/useFocusTrap';
import { useScrollLock } from '@lib/useScrollLock';
import { breakpoints } from '@styles/tokens';
import { Button } from '../Button';
import { Container } from '../Container';
import { Icon } from '../Icon';
import { Logo } from '../Logo';
import { Nav, type NavItem } from '../Nav';
import styles from './Header.module.css';

/** Width at which the full navigation fits next to the logo and the call to action. */
const DESKTOP_QUERY = `(min-width: ${String(breakpoints.xl / 16)}rem)`;

export interface HeaderProps {
  logo: { name: string; tagline: string; href: string };
  /** Accessible name of the navigation landmark, e.g. "Main". */
  navLabel: string;
  items: readonly NavItem[];
  cta: { label: string; href: string };
  /** Accessible name of the mobile menu button, e.g. "Menu". Its state is `aria-expanded`. */
  menuLabel: string;
  /** "Skip to content" link, shown only while it has keyboard focus. */
  skipLink?: { label: string; href: string };
  /** Slot next to the call to action, e.g. the language switch. */
  actions?: ReactNode;
  /** Keep the header at the top of the viewport while scrolling. */
  sticky?: boolean;
  className?: string;
}

/**
 * Site header (Figma 23:13 desktop, 26:175 mobile). From the `xl` breakpoint up it shows the logo,
 * the navigation and the call to action in one row. Below it the navigation moves into a menu
 * opened by a button. While the menu is open: focus is trapped in the header, Esc closes it and
 * returns focus to the button, the page behind does not scroll, and following a link closes it.
 */
export function Header({
  logo,
  navLabel,
  items,
  cta,
  menuLabel,
  skipLink,
  actions,
  sticky = false,
  className,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useFocusTrap(headerRef, open);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);

    // The menu makes no sense on a wide screen: close it if the window grows.
    const media = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener('change', onResize);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onResize);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
  };

  return (
    <>
      {skipLink && (
        <a className={styles.skipLink} href={skipLink.href}>
          {skipLink.label}
        </a>
      )}
      <header
        ref={headerRef}
        className={classNames(styles.header, sticky && styles.sticky, className)}
      >
        <Container className={styles.bar}>
          <Logo href={logo.href} name={logo.name} tagline={logo.tagline} onClick={close} />
          <Nav label={navLabel} items={items} className={styles.desktopNav} />
          <div className={styles.actions}>
            {actions}
            <Button href={cta.href} className={styles.desktopCta}>
              {cta.label}
            </Button>
            <button
              ref={buttonRef}
              type="button"
              className={styles.menuButton}
              aria-label={menuLabel}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => {
                // A header that scrolled away would hide its own menu: bring it back first.
                if (!open && !sticky) headerRef.current?.scrollIntoView({ block: 'start' });
                setOpen((value) => !value);
              }}
            >
              <Icon name={open ? 'close' : 'menu'} size="lg" />
            </button>
          </div>
        </Container>
        <div id={panelId} className={styles.panel} hidden={!open}>
          <Container className={styles.panelContent}>
            <Nav label={navLabel} items={items} orientation="column" onNavigate={close} />
            <Button href={cta.href} fullWidth onClick={close}>
              {cta.label}
            </Button>
          </Container>
        </div>
      </header>
    </>
  );
}
