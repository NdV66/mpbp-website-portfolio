import { Button } from '@ui/Button';
import { Container } from '@ui/Container';
import { Icon } from '@ui/Icon';
import { Photo, type PhotoSource } from '@ui/Photo';
import styles from './Hero.module.css';

export interface HeroLink {
  label: string;
  href: string;
}

export interface HeroProps {
  /** Eyebrow in two lengths: the Figma mobile frame uses the short one. */
  eyebrow: string;
  eyebrowShort: string;
  title: string;
  /** Intro paragraph in two lengths, like the eyebrow. */
  lead: string;
  leadShort: string;
  primaryCta: HeroLink;
  whatsappCta: HeroLink;
  /** Short reassurance points under the buttons (shown on wide screens only, like the design). */
  perks: readonly string[];
  /** Placeholder caption, used until the client supplies the photo. */
  photoCaption: string;
  /** The real photo. Without it the grey placeholder is shown. */
  image?: PhotoSource;
  badge: { value: string; title: string; caption: string };
}

/** Home page hero (Figma 23:33 desktop, 26:187 mobile). The page owns the only `h1`. */
export function Hero({
  eyebrow,
  eyebrowShort,
  title,
  lead,
  leadShort,
  primaryCta,
  whatsappCta,
  perks,
  photoCaption,
  image,
  badge,
}: HeroProps) {
  return (
    <section className={styles.hero}>
      <Container className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className={styles.rule} aria-hidden="true" />
            <span className={styles.wide}>{eyebrow}</span>
            <span className={styles.narrow}>{eyebrowShort}</span>
          </p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lead}>
            <span className={styles.wide}>{lead}</span>
            <span className={styles.narrow}>{leadShort}</span>
          </p>
          <div className={styles.ctas}>
            <Button href={primaryCta.href} className={styles.cta}>
              {primaryCta.label}
            </Button>
            <Button
              href={whatsappCta.href}
              variant="whatsapp"
              className={styles.cta}
              target="_blank"
              rel="noopener noreferrer"
            >
              {whatsappCta.label}
            </Button>
          </div>
          <ul className={styles.perks}>
            {perks.map((perk) => (
              <li key={perk} className={styles.perk}>
                <Icon name="check" size="xs" className={styles.perkIcon} />
                {perk}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.media}>
          {image ? (
            <Photo
              {...image}
              ratio="var(--hero-photo-ratio)"
              radius="3xl"
              loading={'eager' as const}
              fetchPriority={'high' as const}
            />
          ) : (
            <Photo caption={photoCaption} ratio="var(--hero-photo-ratio)" radius="3xl" />
          )}
          <div className={styles.badge}>
            <span className={styles.badgeValue}>{badge.value}</span>
            <span className={styles.badgeText}>
              <span className={styles.badgeTitle}>{badge.title}</span>
              <span className={styles.badgeCaption}>{badge.caption}</span>
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
