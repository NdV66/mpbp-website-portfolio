import { Container } from '@ui/Container';
import { ContactCard, type ContactCardProps } from '@ui/ContactCard';
import { TextLink } from '@ui/TextLink';
import { ContactForm, type ContactFormProps } from './ContactForm';
import styles from './Contact.module.css';

export interface ContactProps {
  form: Omit<ContactFormProps, 'titleId' | 'onSubmit'>;
  /** Delivers the enquiry; the stand-in is used when omitted (see `lib/enquiry`). */
  onSubmit?: ContactFormProps['onSubmit'];
  /** Accessible name of the list of direct contact details. */
  directLabel: string;
  direct: readonly ContactCardProps[];
  /** Where to find us: a heading, each place with its address, and directions where visitors go. */
  find: {
    title: string;
    places: readonly {
      name: string;
      address: string;
      directions?: { label: string; href: string };
    }[];
  };
}

const TITLE_ID = 'contact-title';
const FIND_ID = 'contact-find-title';

/**
 * "Get in touch" (Figma 25:247 desktop, 27:403 mobile): the enquiry form, the direct contact
 * cards and the way to our showroom and workshop. The way to us is left out on phones, like the mobile design.
 */
export function Contact({ form, onSubmit, directLabel, direct, find }: ContactProps) {
  return (
    <section id="contact" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.row}>
        <ContactForm {...form} titleId={TITLE_ID} {...(onSubmit ? { onSubmit } : {})} />
        <div className={styles.aside}>
          <ul className={styles.cards} aria-label={directLabel}>
            {direct.map((card) => (
              <li key={card.label}>
                <ContactCard {...card} />
              </li>
            ))}
          </ul>
          <section className={styles.find} aria-labelledby={FIND_ID}>
            <h3 id={FIND_ID} className={styles.findTitle}>
              {find.title}
            </h3>
            <ul className={styles.places}>
              {find.places.map((place) => (
                <li key={place.name} className={styles.place}>
                  <span className={styles.placeName}>{place.name}</span>
                  <span className={styles.placeAddress}>{place.address}</span>
                  {place.directions && (
                    <TextLink href={place.directions.href}>{place.directions.label}</TextLink>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
    </section>
  );
}
