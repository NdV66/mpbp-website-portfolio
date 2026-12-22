import { useState } from 'react';
import { classNames } from '@lib/classNames';
import { Button } from '@ui/Button';
import { Container } from '@ui/Container';
import { FilterChips, type FilterOption } from '@ui/FilterChips';
import { Lightbox } from '@ui/Lightbox';
import type { PhotoSource } from '@ui/Photo';
import { ProjectCard } from '@ui/ProjectCard';
import { SectionHead } from '@ui/SectionHead';
import { useTranslations } from '@i18n/useTranslations';
import styles from './Projects.module.css';

export interface ProjectItem {
  id: string;
  /** Matches the `value` of one of the filters. */
  category: string;
  title: string;
  /** Line under the title, already translated: the kind of work, e.g. "Windows". */
  meta: string;
  photoCaption: string;
  image?: PhotoSource;
  /** Large version of the photo. With it, the photo can be opened full screen. */
  full?: string;
}

export interface ProjectsProps {
  /** Locale of the page, for the pluralised result count read out to screen readers. */
  locale: string;
  eyebrow: string;
  title: string;
  /** Introduction under the title. */
  lead?: string;
  filterLabel: string;
  /** The first filter is "all": it selects every project. */
  filters: readonly FilterOption[];
  items: readonly ProjectItem[];
  showMoreLabel: string;
}

const TITLE_ID = 'projects-title';
/** Projects shown at first, and added by each click on "Show more" (two rows of three). */
const PAGE_SIZE = 6;

/**
 * "Recent projects" (Figma 24:164 desktop, 27:300 mobile): filter chips, a grid of project cards
 * and "Show more". On phones only the first three cards show until "Show more" is pressed, like
 * the mobile design; that is done in CSS, so the markup is the same everywhere.
 */
export function Projects({
  locale,
  eyebrow,
  title,
  lead,
  filterLabel,
  filters,
  items,
  showMoreLabel,
}: ProjectsProps) {
  const t = useTranslations(locale);
  const [filter, setFilter] = useState(filters[0]?.value ?? '');
  const [shown, setShown] = useState(PAGE_SIZE);
  const [phoneExpanded, setPhoneExpanded] = useState(false);
  const [opened, setOpened] = useState<number | null>(null);

  const matching = items.filter((item) => filter === filters[0]?.value || item.category === filter);
  const visible = matching.slice(0, shown);
  const moreOnDesktop = matching.length > shown;
  const moreOnPhone = !phoneExpanded && matching.length > 3;
  // The lightbox walks through every project of the chosen filter, shown on the page or not.
  const large = matching.flatMap((item) =>
    item.image && item.full
      ? [{ id: item.id, src: item.full, alt: item.image.alt, caption: item.title }]
      : [],
  );

  const changeFilter = (next: string) => {
    setFilter(next);
    setShown(PAGE_SIZE);
    setPhoneExpanded(false);
  };

  return (
    <section id="projects" className={styles.section} aria-labelledby={TITLE_ID}>
      <Container className={styles.inner}>
        <SectionHead
          className={classNames(styles.head)}
          titleId={TITLE_ID}
          eyebrow={eyebrow}
          title={title}
        >
          <FilterChips
            label={filterLabel}
            options={filters}
            value={filter}
            onValueChange={changeFilter}
          />
        </SectionHead>
        {lead && <p className={styles.lead}>{lead}</p>}
        <p className={styles.count} role="status">
          {t('projects.resultCount', { count: matching.length })}
        </p>
        <ul className={styles.grid}>
          {visible.map((item, index) => (
            <li
              key={item.id}
              className={classNames(
                styles.item,
                index >= 3 && !phoneExpanded && styles.phoneHidden,
              )}
            >
              <ProjectCard
                title={item.title}
                meta={item.meta}
                photoCaption={item.photoCaption}
                {...(item.image && { image: item.image })}
                {...(item.full && {
                  enlarge: {
                    label: t('projects.lightbox.enlarge', { title: item.title }),
                    onClick: () => {
                      setOpened(large.findIndex((picture) => picture.id === item.id));
                    },
                  },
                })}
              />
            </li>
          ))}
        </ul>
        {(moreOnDesktop || moreOnPhone) && (
          <div className={classNames(styles.more, !moreOnDesktop && styles.moreOnPhoneOnly)}>
            <Button
              variant="secondary"
              className={styles.moreButton}
              onClick={() => {
                setPhoneExpanded(true);
                setShown((count) => count + PAGE_SIZE);
              }}
            >
              {showMoreLabel}
            </Button>
          </div>
        )}
      </Container>
      <Lightbox
        pictures={large}
        index={opened}
        onIndexChange={setOpened}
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
