import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Reviews, type ReviewsProps } from './Reviews';

const props: ReviewsProps = {
  eyebrow: 'Reviews',
  title: 'Rated by our clients',
  rating: 5,
  ratingText: '5.0 out of 5 on Google',
  details: 'Based on 13 reviews, November 2026',
  link: { label: 'Read our reviews on Google', href: 'https://example.com/reviews' },
  image: { src: '/doors.webp', alt: 'Glazed timber doors' },
};

describe('Reviews', () => {
  it('is a region named by its heading, anchored for links', () => {
    render(<Reviews {...props} />);
    expect(screen.getByRole('region', { name: 'Rated by our clients' })).toHaveAttribute(
      'id',
      'reviews',
    );
  });

  it('shows the rating and what it is based on', () => {
    render(<Reviews {...props} />);
    expect(screen.getByText('5.0 out of 5 on Google')).toBeInTheDocument();
    expect(screen.getByText('Based on 13 reviews, November 2026')).toBeInTheDocument();
  });

  it('shows the photo with its alternative text', () => {
    render(<Reviews {...props} />);
    expect(screen.getByRole('img', { name: 'Glazed timber doors' })).toHaveAttribute(
      'src',
      '/doors.webp',
    );
  });

  it('links to the Google reviews once, in a new tab', () => {
    render(<Reviews {...props} />);
    const link = screen.getByRole('link', { name: 'Read our reviews on Google' });
    expect(link).toHaveAttribute('href', 'https://example.com/reviews');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
});
