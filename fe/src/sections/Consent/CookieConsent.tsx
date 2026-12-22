import { CookieBanner, type CookieBannerProps } from '@ui/CookieBanner';
import { useAnalyticsConsent } from './useAnalyticsConsent';

export interface CookieConsentProps {
  /** The Google Analytics measurement ID, `G-…`. */
  measurementId: string;
  /** The words of the banner. The buttons are wired here. */
  banner: Omit<CookieBannerProps, 'onAccept' | 'onReject' | 'className'>;
}

/**
 * Asks about analytics cookies until the visitor has answered, and starts Google Analytics only
 * after a "yes". An earlier "yes" starts it again on the next page without asking.
 */
export function CookieConsent({ measurementId, banner }: CookieConsentProps) {
  const { choice, accept, reject } = useAnalyticsConsent(measurementId);
  if (choice !== null) return null;
  return <CookieBanner {...banner} onAccept={accept} onReject={reject} />;
}
