import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import styles from './RatingSummary.module.css';

const STAR_COUNT = 5;
const STAR_SIZE = 18;
const STAR_PITCH = 19.5;
const STARS_WIDTH = 96;
// Star outline from Figma (18px box), repeated every 19.5px.
const STAR_PATH =
  'M9 0.8L11.5 6.1L17.2 6.8L13 10.7L14.1 16.4L9 13.6L3.9 16.4L5 10.7L0.8 6.8L6.5 6.1Z';

export interface RatingSummaryProps extends ComponentPropsWithoutRef<'div'> {
  /** Average rating, 0 to 5. The last star is filled in part for fractions. */
  rating: number;
  /** The rating in words, e.g. "5.0 out of 5 on Google". The stars only repeat it. */
  ratingText: string;
  /** What the average rests on, e.g. "Based on 13 reviews, November 2026". */
  details: string;
  /** What follows, e.g. a link to the reviews. */
  children?: ReactNode;
}

/** Average rating from a review site: stars, the figure in words and its basis. */
export function RatingSummary({
  rating,
  ratingText,
  details,
  children,
  className,
  ...rest
}: RatingSummaryProps) {
  const clipId = useId();
  const filled = Math.min(STAR_COUNT, Math.max(0, rating));
  const whole = Math.floor(filled);
  // Whole stars with their gaps, then a part of the next star, so a fraction never cuts a gap.
  const filledWidth =
    filled === STAR_COUNT ? STARS_WIDTH : whole * STAR_PITCH + (filled - whole) * STAR_SIZE;
  const stars = Array.from({ length: STAR_COUNT }, (_, index) => (
    <path key={index} d={STAR_PATH} transform={`translate(${String(index * STAR_PITCH)} 0)`} />
  ));

  return (
    <div className={classNames(styles.summary, className)} {...rest}>
      <svg
        className={styles.stars}
        viewBox={`0 0 ${String(STARS_WIDTH)} ${String(STAR_SIZE)}`}
        aria-hidden="true"
        focusable="false"
      >
        <clipPath id={clipId}>
          <rect width={filledWidth} height={STAR_SIZE} />
        </clipPath>
        <g className={styles.starOff}>{stars}</g>
        <g className={styles.starOn} clipPath={`url(#${clipId})`}>
          {stars}
        </g>
      </svg>
      <p className={styles.rating}>{ratingText}</p>
      <p className={styles.details}>{details}</p>
      {children && <div className={styles.action}>{children}</div>}
    </div>
  );
}
