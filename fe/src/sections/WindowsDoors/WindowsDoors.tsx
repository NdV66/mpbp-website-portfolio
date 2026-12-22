import { Container } from '@ui/Container';
import { FeatureCard, type FeatureCardProps } from '@ui/FeatureCard';
import { SectionHead } from '@ui/SectionHead';
import styles from './WindowsDoors.module.css';

export interface WindowsDoorsProps {
  eyebrow: string;
  title: string;
  /** Intro in two lengths: the Figma mobile frame uses the shorter one. */
  lead: string;
  leadShort: string;
  /** The two main services. Their headings are h3 under the section's h2. */
  cards: readonly [FeatureCardProps, FeatureCardProps];
}

const TITLE_ID = 'windows-doors-title';

/** "Windows & Doors" section with two feature cards (Figma 23:95 desktop, 26:231 mobile). */
export function WindowsDoors({ eyebrow, title, lead, leadShort, cards }: WindowsDoorsProps) {
  return (
    <section id="windows-doors" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.inner}>
        <SectionHead titleId={TITLE_ID} eyebrow={eyebrow} title={title} />
        <p className={styles.lead}>
          <span className={styles.wide}>{lead}</span>
          <span className={styles.narrow}>{leadShort}</span>
        </p>
        <div className={styles.cards}>
          {cards.map((card) => (
            <FeatureCard key={card.title} {...card} />
          ))}
        </div>
      </Container>
    </section>
  );
}
