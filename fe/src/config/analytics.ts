/**
 * Google Analytics 4 is off until a measurement ID is given at build time
 * (`PUBLIC_GA_MEASUREMENT_ID`, see `.env.example`). Without one the site loads nothing from
 * Google, shows no cookie banner and sets no cookies.
 */

/** A GA4 measurement ID looks like `G-` followed by letters and digits. */
const MEASUREMENT_ID = /^G-[A-Z0-9]{6,12}$/;

/** The measurement ID in the environment, or `undefined` when it is missing or malformed. */
export function readMeasurementId(
  env: Readonly<Record<string, string | boolean | undefined>>,
): string | undefined {
  const value = env['PUBLIC_GA_MEASUREMENT_ID'];
  if (typeof value !== 'string') return undefined;
  const id = value.trim();
  return MEASUREMENT_ID.test(id) ? id : undefined;
}

/** Where the tag script comes from. The content security policy allows this origin only when analytics is on. */
export const GOOGLE_TAG_ORIGIN = 'https://www.googletagmanager.com';
