import { AreaChip } from '@ui/AreaChip';
import { Container } from '@ui/Container';
import { ServiceAreaMap, type ServiceAreaMapProps } from '@ui/ServiceAreaMap';
import styles from './Areas.module.css';

export interface AreasProps {
  eyebrow: string;
  title: string;
  lead: string;
  /** Accessible name of the list of counties. */
  countiesLabel: string;
  counties: readonly string[];
  /** The county map: its accessible name and the county names written on it. */
  map: ServiceAreaMapProps;
}

const TITLE_ID = 'areas-title';

/** "Areas we cover" (Figma 25:212 desktop, 27:370 mobile): copy, county chips and a map. */
export function Areas({ eyebrow, title, lead, countiesLabel, counties, map }: AreasProps) {
  return (
    <section id="areas" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.row}>
        <div className={styles.copy}>
          <div className={styles.head}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h2 id={TITLE_ID} className={styles.title}>
              {title}
            </h2>
            <p className={styles.lead}>{lead}</p>
          </div>
          <ul className={styles.counties} aria-label={countiesLabel}>
            {counties.map((county) => (
              <li key={county} className={styles.county}>
                <AreaChip className={styles.chip}>{county}</AreaChip>
              </li>
            ))}
          </ul>
        </div>
        <ServiceAreaMap {...map} className={styles.map} />
      </Container>
    </section>
  );
}
