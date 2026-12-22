import { useRef } from 'react';
import { classNames } from '@lib/classNames';
import { useDragScroll } from '@lib/useDragScroll';
import { useSnapIndex } from '@lib/useSnapIndex';
import { Container } from '@ui/Container';
import { SectionHead } from '@ui/SectionHead';
import { ServiceCard, type ServiceCardProps } from '@ui/ServiceCard';
import styles from './OtherServices.module.css';

export interface OtherServicesProps {
  eyebrow: string;
  title: string;
  /** Short intro, shown from tablet width up (the mobile design has none). */
  lead: string;
  /** Accessible name of the scrollable list of services on narrow screens. */
  carouselLabel: string;
  services: readonly ServiceCardProps[];
}

const TITLE_ID = 'services-title';

/**
 * "Other services" (Figma 23:156 desktop, 26:290 mobile): a five-column grid from 80rem, a
 * horizontally scrolling, snapping row below it with dots showing where you are. The row is a
 * focusable region, so it also scrolls with the arrow keys.
 */
export function OtherServices({
  eyebrow,
  title,
  lead,
  carouselLabel,
  services,
}: OtherServicesProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const { active, onScroll } = useSnapIndex(listRef);
  const { dragging, props: drag } = useDragScroll();

  return (
    <section id="services" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container>
        <SectionHead
          titleId={TITLE_ID}
          eyebrow={eyebrow}
          title={title}
          lead={lead}
          leadClassName={classNames(styles.lead)}
        />
      </Container>
      <div
        className={styles.track}
        role="region"
        aria-label={carouselLabel}
        // Scrollable regions must be reachable by keyboard so they can be scrolled with the arrows.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={onScroll}
        data-dragging={dragging}
        {...drag}
      >
        <ul ref={listRef} className={styles.list}>
          {services.map((service) => (
            <li key={service.title} className={styles.item}>
              <ServiceCard {...service} headingLevel={3} />
            </li>
          ))}
        </ul>
      </div>
      <Container className={styles.dotsRow}>
        <div className={styles.dots} aria-hidden="true">
          {services.map((service, index) => (
            <span
              key={service.title}
              className={classNames(styles.dot, index === active && styles.dotActive)}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
