import { Container } from '@ui/Container';
import { InfoNote } from '@ui/InfoNote';
import { SectionHead } from '@ui/SectionHead';
import { StepCard } from '@ui/StepCard';
import { classNames } from '@lib/classNames';
import styles from './HowWeWork.module.css';

export interface HowWeWorkStep {
  title: string;
  body: string;
}

export interface HowWeWorkProps {
  eyebrow: string;
  title: string;
  /** Short intro, shown from tablet width up (the mobile design has none). */
  lead: string;
  steps: readonly HowWeWorkStep[];
  /** Timing note in two lengths: the Figma mobile frame uses the shorter one. */
  timing: string;
  timingShort: string;
}

const TITLE_ID = 'process-title';

/** Zero-padded step number: 1 becomes "01". Digits are the same in every supported language. */
const stepNumber = (index: number): string => String(index + 1).padStart(2, '0');

/** "How we work" (Figma 24:109 desktop, 26:352 mobile): numbered steps and a timing note. */
export function HowWeWork({ eyebrow, title, lead, steps, timing, timingShort }: HowWeWorkProps) {
  return (
    <section id="process" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.inner}>
        <SectionHead
          className={styles.head}
          titleId={TITLE_ID}
          eyebrow={eyebrow}
          title={title}
          lead={lead}
          leadClassName={classNames(styles.lead)}
        />
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <StepCard
                className={styles.card}
                number={stepNumber(index)}
                title={step.title}
                body={step.body}
              />
            </li>
          ))}
        </ol>
        <InfoNote icon="clock" className={styles.note}>
          <span className={styles.wide}>{timing}</span>
          <span className={styles.narrow}>{timingShort}</span>
        </InfoNote>
      </Container>
    </section>
  );
}
