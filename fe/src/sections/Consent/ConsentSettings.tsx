import { Button } from '@ui/Button';
import { useAnalyticsConsent } from './useAnalyticsConsent';
import styles from './ConsentSettings.module.css';

export interface ConsentSettingsProps {
  measurementId: string;
  /** Name of the group of controls, e.g. "Analytics cookies". */
  label: string;
  /** What the current choice is, in words. */
  status: { granted: string; denied: string; unset: string };
  acceptLabel: string;
  rejectLabel: string;
}

/**
 * The cookie settings on the cookie policy page: the current choice in words and the two ways to
 * change it. The status is announced when it changes.
 */
export function ConsentSettings({
  measurementId,
  label,
  status,
  acceptLabel,
  rejectLabel,
}: ConsentSettingsProps) {
  const { choice, accept, reject } = useAnalyticsConsent(measurementId);
  const words = { granted: status.granted, denied: status.denied, null: status.unset };
  return (
    <div role="group" aria-label={label} className={styles.settings}>
      <p role="status" className={styles.status}>
        {choice === undefined ? '' : words[`${choice}`]}
      </p>
      <div className={styles.actions}>
        <Button type="button" variant="primary" className={styles.action} onClick={reject}>
          {rejectLabel}
        </Button>
        <Button type="button" variant="primary" className={styles.action} onClick={accept}>
          {acceptLabel}
        </Button>
      </div>
    </div>
  );
}
