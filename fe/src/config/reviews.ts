/**
 * The business's rating on Google, copied by hand from its listing (contact.googleReviewsHref).
 * Nothing updates it: change all three values together after reading the listing again.
 */
export const googleRating = {
  average: 5,
  count: 13,
  /** ISO date the figures were read. Shown on the page as month and year. */
  checkedOn: '2026-11-30',
} as const;
