import { classNames } from '@lib/classNames';
import { Button } from '../Button';
import { TextLink } from '../TextLink';
import styles from './CookieBanner.module.css';

export interface CookieBannerProps {
  /** Landmark name, e.g. "Cookie choices". */
  label: string;
  title: string;
  body: string;
  acceptLabel: string;
  rejectLabel: string;
  /** Link to the page that explains the cookies. */
  policy: { label: string; href: string };
  onAccept: () => void;
  onReject: () => void;
  className?: string;
}

/**
 * Banner stuck to the bottom of the screen that asks about optional cookies. Accepting and
 * rejecting are the same kind of button with the same weight, so saying no is as easy as saying
 * yes. It does not move focus or block the page; the owner decides when to show it.
 */
export function CookieBanner({
  label,
  title,
  body,
  acceptLabel,
  rejectLabel,
  policy,
  onAccept,
  onReject,
  className,
}: CookieBannerProps) {
  return (
    <section aria-label={label} className={classNames(styles.banner, className)}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.body}>{body}</p>
          <TextLink href={policy.href} icon={null} className={styles.policy}>
            {policy.label}
          </TextLink>
        </div>
        <div className={styles.actions}>
          <Button type="button" variant="primary" className={styles.action} onClick={onReject}>
            {rejectLabel}
          </Button>
          <Button type="button" variant="primary" className={styles.action} onClick={onAccept}>
            {acceptLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
