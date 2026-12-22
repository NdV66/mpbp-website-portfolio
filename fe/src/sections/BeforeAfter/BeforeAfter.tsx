import { useState } from 'react';
import { BeforeAfter } from '@ui/BeforeAfter';
import { Container } from '@ui/Container';
import { Lightbox, type LightboxPicture } from '@ui/Lightbox';
import type { PhotoSource } from '@ui/Photo';
import { SectionHead } from '@ui/SectionHead';
import { useTranslations } from '@i18n/useTranslations';
import styles from './BeforeAfter.module.css';

export interface BeforeAfterStory {
  id: string;
  title: string;
  /** What was done, in a sentence or two. */
  description: string;
  before: PhotoSource;
  after: PhotoSource;
  /** Name of the button that opens all the photos of this job. */
  enlargeLabel: string;
  /** Every photo of the job, from before to after, in the order they are shown full screen. */
  pictures: readonly LightboxPicture[];
}

export interface BeforeAfterGalleryProps {
  /** Locale of the page, for the "2 of 5" line in the full-screen view. */
  locale: string;
  eyebrow: string;
  title: string;
  lead: string;
  beforeLabel: string;
  afterLabel: string;
  stories: readonly BeforeAfterStory[];
}

const TITLE_ID = 'before-after-title';

/** "Before and after": one row per job, with all its photos in a full-screen view. */
export function BeforeAfterGallery({
  locale,
  eyebrow,
  title,
  lead,
  beforeLabel,
  afterLabel,
  stories,
}: BeforeAfterGalleryProps) {
  const t = useTranslations(locale);
  const [opened, setOpened] = useState<{ id: string; index: number } | null>(null);
  const pictures = stories.find((story) => story.id === opened?.id)?.pictures ?? [];

  return (
    <section id="before-after" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.inner}>
        <SectionHead titleId={TITLE_ID} eyebrow={eyebrow} title={title} />
        <p className={styles.lead}>{lead}</p>
        <ul className={styles.list}>
          {stories.map((story, position) => (
            <li key={story.id} className={styles.story}>
              <div className={styles.text}>
                <div className={styles.heading}>
                  <span className={styles.number} aria-hidden="true">
                    {String(position + 1).padStart(2, '0')}
                  </span>
                  <h3 className={styles.title}>{story.title}</h3>
                </div>
                <p className={styles.description}>{story.description}</p>
              </div>
              <BeforeAfter
                className={styles.pair}
                before={story.before}
                after={story.after}
                beforeLabel={beforeLabel}
                afterLabel={afterLabel}
                enlarge={{
                  label: story.enlargeLabel,
                  onClick: () => {
                    setOpened({ id: story.id, index: 0 });
                  },
                }}
              />
            </li>
          ))}
        </ul>
      </Container>
      <Lightbox
        pictures={pictures}
        index={opened?.index ?? null}
        onIndexChange={(index) => {
          setOpened((current) => current && { ...current, index });
        }}
        onClose={() => {
          setOpened(null);
        }}
        labels={{
          dialog: t('projects.lightbox.label'),
          close: t('projects.lightbox.close'),
          previous: t('projects.lightbox.previous'),
          next: t('projects.lightbox.next'),
        }}
        position={(current, total) => t('projects.lightbox.position', { current, total })}
      />
    </section>
  );
}
