import { Button } from '@ui/Button';
import { Container } from '@ui/Container';
import { Icon } from '@ui/Icon';
import { Photo, type PhotoSource } from '@ui/Photo';
import { TextLink } from '@ui/TextLink';
import styles from './VisitWorkshop.module.css';

export interface VisitLocation {
  /** "Showroom" or "Workshop". */
  name: string;
  address: string;
  hours: string;
}

export interface VisitWorkshopProps {
  eyebrow: string;
  title: string;
  lead: string;
  photoCaption: string;
  /** The real photo. Without it the grey placeholder is shown. */
  image?: PhotoSource;
  /** Accessible name of the list of places. */
  locationsLabel: string;
  locations: readonly VisitLocation[];
  cta: { label: string; href: string };
  /** Link to a route planner for the place visitors should travel to. Sits next to the button. */
  directions: { label: string; href: string };
}

const TITLE_ID = 'visit-title';

/** "Visit the workshop" (Figma 24:133 desktop, 27:279 mobile): dark band, photo, addresses. */
export function VisitWorkshop({
  eyebrow,
  title,
  lead,
  photoCaption,
  image,
  locationsLabel,
  locations,
  cta,
  directions,
}: VisitWorkshopProps) {
  return (
    <section id="visit" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.row}>
        <div className={styles.media}>
          {image ? (
            <Photo {...image} ratio="var(--workshop-photo-ratio)" radius="2xl" />
          ) : (
            <Photo caption={photoCaption} ratio="var(--workshop-photo-ratio)" radius="2xl" />
          )}
        </div>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 id={TITLE_ID} className={styles.title}>
            {title}
          </h2>
          <p className={styles.lead}>{lead}</p>
          <ul className={styles.locations} aria-label={locationsLabel}>
            {locations.map((location) => (
              <li key={location.name} className={styles.location}>
                <h3 className={styles.locationName}>
                  <Icon name="pin" size="sm" className={styles.pin} />
                  {location.name}
                </h3>
                <p className={styles.address}>{location.address}</p>
                <p className={styles.hours}>{location.hours}</p>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Button href={cta.href} variant="light" className={styles.cta}>
              {cta.label}
            </Button>
            <TextLink href={directions.href} className={styles.directions}>
              {directions.label}
            </TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
