import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WindowsDoors, type WindowsDoorsProps } from './WindowsDoors';

const props: WindowsDoorsProps = {
  eyebrow: 'Our speciality',
  title: 'Windows & Doors',
  lead: 'Made to measure for your home.',
  leadShort: 'Made to measure.',
  cards: [
    {
      title: 'Timber Windows',
      description: 'Sash and casement.',
      features: ['Made to measure'],
      link: { label: 'See window projects', href: '#projects' },
      photoCaption: 'Photo — windows',
    },
    {
      title: 'Timber Doors',
      description: 'Front and back doors.',
      features: ['Choice of timber'],
      link: { label: 'See door projects', href: '#projects' },
      photoCaption: 'Photo — door',
    },
  ],
};

describe('WindowsDoors', () => {
  it('is a region named by its heading, anchored for the navigation', () => {
    render(<WindowsDoors {...props} />);
    const region = screen.getByRole('region', { name: 'Windows & Doors' });
    expect(region).toHaveAttribute('id', 'windows-doors');
  });

  it('has an h2 for the section and an h3 per card', () => {
    render(<WindowsDoors {...props} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Windows & Doors' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Timber Windows',
      'Timber Doors',
    ]);
  });

  it('shows the lead and both cards with their links', () => {
    render(<WindowsDoors {...props} />);
    expect(screen.getByText('Made to measure for your home.')).toBeInTheDocument();
    expect(screen.getByText('Made to measure.')).toBeInTheDocument();
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(2);
    const doors = cards[1];
    if (!doors) throw new Error('doors card not found');
    expect(within(doors).getByRole('link')).toHaveTextContent('See door projects');
  });
});
