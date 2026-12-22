import type { ReactNode } from 'react';
import { Container } from '@ui/Container';
import { InfoNote } from '@ui/InfoNote';
import { TextLink } from '@ui/TextLink';
import styles from './LegalDocument.module.css';

export interface LegalSection {
  /** Anchor id, e.g. "settings", so other pages can link straight to the section. */
  id: string;
  heading: string;
  /** Paragraphs separated by a blank line. */
  body: string;
  /** Optional bullet points after the paragraphs, one per line. */
  list?: string;
  /** Optional closing paragraph after the list. */
  after?: string;
  /** Optional link to a related page, shown last. */
  link?: { label: string; href: string };
}

const PARAGRAPH_BREAK = /\n\s*\n/;
const LINE_BREAK = /\n/;

/** Splits a message into its non-empty parts: paragraphs on blank lines, list items on lines. */
const parts = (text: string, separator: RegExp): string[] =>
  text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

export interface LegalDocumentProps {
  title: string;
  lead: string;
  /** Version line under the introduction, e.g. "Last updated 6 December 2026". */
  updated?: string;
  /** The sections after the introduction. */
  sections?: readonly LegalSection[];
  /** Content shown at the end of the section whose `id` is `extraSectionId`, e.g. controls. */
  extra?: ReactNode;
  extraSectionId?: string;
  /** Shown in a callout above the text, e.g. while it is a draft. */
  note?: string;
  /** Who to ask, already composed: "Questions? Email x@y.z". */
  questions: string;
  backLink: { label: string; href: string };
}

/**
 * A text page: heading, introduction, sections and a way back. Used for the privacy policy, the
 * cookie policy and the terms. The page owns the only `h1`.
 */
export function LegalDocument({
  title,
  lead,
  updated,
  sections = [],
  extra,
  extraSectionId,
  note,
  questions,
  backLink,
}: LegalDocumentProps) {
  return (
    <article className={styles.page}>
      <Container className={styles.inner}>
        <TextLink href={backLink.href} icon={null} className={styles.back}>
          {backLink.label}
        </TextLink>
        <header className={styles.head}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lead}>{lead}</p>
          {updated && <p className={styles.updated}>{updated}</p>}
        </header>
        {note && <InfoNote>{note}</InfoNote>}
        {sections.map((section) => (
          <section key={section.id} id={section.id} className={styles.section}>
            <h2 className={styles.heading}>{section.heading}</h2>
            {parts(section.body, PARAGRAPH_BREAK).map((paragraph) => (
              <p key={paragraph} className={styles.body}>
                {paragraph}
              </p>
            ))}
            {section.list && (
              <ul className={styles.list}>
                {parts(section.list, LINE_BREAK).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.after && <p className={styles.body}>{section.after}</p>}
            {extra && section.id === extraSectionId && extra}
            {section.link && (
              <TextLink href={section.link.href} icon={null} className={styles.link}>
                {section.link.label}
              </TextLink>
            )}
          </section>
        ))}
        <p className={styles.questions}>{questions}</p>
      </Container>
    </article>
  );
}
