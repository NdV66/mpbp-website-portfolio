import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BeforeAfterGallery, type BeforeAfterGalleryProps } from './BeforeAfter';

const story = (id: string) => ({
  id,
  title: `Job ${id}`,
  description: `Work on ${id}`,
  before: { src: `/${id}-before.webp`, alt: `${id} before` },
  after: { src: `/${id}-after.webp`, alt: `${id} after` },
  enlargeLabel: `See all photos: ${id}`,
  pictures: [1, 2, 3].map((n) => ({
    src: `/${id}-${String(n)}.webp`,
    alt: `${id} picture ${String(n)}`,
    caption: `${id} caption ${String(n)}`,
  })),
});

const props: BeforeAfterGalleryProps = {
  locale: 'en',
  eyebrow: 'Before and after',
  title: 'What we changed',
  lead: 'Some jobs.',
  beforeLabel: 'Before',
  afterLabel: 'After',
  stories: [story('a'), story('b')],
};

describe('BeforeAfterGallery', () => {
  it('is a region named by its heading, with a heading for every job', () => {
    render(<BeforeAfterGallery {...props} />);
    expect(screen.getByRole('region', { name: 'What we changed' })).toHaveAttribute(
      'id',
      'before-after',
    );
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Job a',
      'Job b',
    ]);
  });

  it('opens the photos of the chosen job only, and moves through them', async () => {
    const user = userEvent.setup();
    render(<BeforeAfterGallery {...props} />);
    await user.click(screen.getByRole('button', { name: 'See all photos: b' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt', 'b picture 1');
    expect(within(dialog).getByText('1 of 3')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }));
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt', 'b picture 2');
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
