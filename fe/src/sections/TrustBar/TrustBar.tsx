import { Container } from '@ui/Container';
import { TrustItem } from '@ui/TrustItem';
import styles from './TrustBar.module.css';

export interface TrustBarProps {
  /** The reassurance points, already translated. */
  items: readonly string[];
  /** Small print under the list, e.g. what an asterisk in an item refers to. */
  note?: string;
}

/** Strip of reassurance points under the hero (Figma 23:69 desktop, 26:205 mobile). */
export function TrustBar({ items, note }: TrustBarProps) {
  return (
    <section className={styles.bar}>
      <Container>
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item}>
              <TrustItem>{item}</TrustItem>
            </li>
          ))}
        </ul>
        {note && <p className={styles.note}>{note}</p>}
      </Container>
    </section>
  );
}
