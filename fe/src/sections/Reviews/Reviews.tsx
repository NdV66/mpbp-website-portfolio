import { Container } from '@ui/Container';
import { Photo, type PhotoSource } from '@ui/Photo';
import { RatingSummary } from '@ui/RatingSummary';
import { SectionHead } from '@ui/SectionHead';
import { TextLink } from '@ui/TextLink';
import styles from './Reviews.module.css';

export interface ReviewsProps {
  eyebrow: string;
  title: string;
  /** Average rating, 0 to 5. */
  rating: number;
  /** The rating in words, e.g. "5.0 out of 5 on Google". */
  ratingText: string;
  /** Number of reviews and the date the figures were read. */
  details: string;
  /** Link to the business's Google reviews. */
  link: { label: string; href: string };
  /** A finished piece of work, shown next to the rating. */
  image: PhotoSource;
}

const TITLE_ID = 'reviews-title';

/**
 * The Google rating and a link to the reviews themselves. No review is quoted on the site, so no
 * author's text or name is republished.
 */
export function Reviews({
  eyebrow,
  title,
  rating,
  ratingText,
  details,
  link,
  image,
}: ReviewsProps) {
  return (
    <section id="reviews" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.inner}>
        <div className={styles.copy}>
          <SectionHead titleId={TITLE_ID} eyebrow={eyebrow} title={title} />
          <RatingSummary
            rating={rating}
            ratingText={ratingText}
            details={details}
            className={styles.summary}
          >
            <TextLink href={link.href} target="_blank">
              {link.label}
            </TextLink>
          </RatingSummary>
        </div>
        <Photo {...image} ratio="4 / 3" radius="2xl" />
      </Container>
    </section>
  );
}
