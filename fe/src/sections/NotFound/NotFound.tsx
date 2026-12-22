import { Button } from '@ui/Button';
import { Container } from '@ui/Container';
import styles from './NotFound.module.css';

export interface NotFoundProps {
  title: string;
  lead: string;
  home: { label: string; href: string };
  contact: { label: string; href: string };
}

/** What a visitor sees at an address that does not exist: what happened and two ways on. */
export function NotFound({ title, lead, home, contact }: NotFoundProps) {
  return (
    <section className={styles.page}>
      <Container className={styles.inner}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>{lead}</p>
        <div className={styles.actions}>
          <Button href={home.href}>{home.label}</Button>
          <Button variant="secondary" href={contact.href}>
            {contact.label}
          </Button>
        </div>
      </Container>
    </section>
  );
}
