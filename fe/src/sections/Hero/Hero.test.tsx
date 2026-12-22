import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Hero, type HeroProps } from './Hero';

const props: HeroProps = {
  eyebrow: 'Bespoke joinery · Berks, Oxon, Bucks & Hants',
  eyebrowShort: 'Joinery · Thames Valley & Hants',
  title: 'Timber windows & doors, handmade locally',
  lead: 'Long lead.',
  leadShort: 'Short lead.',
  primaryCta: { label: 'Book a free home visit', href: '#contact' },
  whatsappCta: { label: 'Message us on WhatsApp', href: 'https://wa.me/447000000000' },
  perks: ['Free, no-obligation quote', '5-year guarantee'],
  photoCaption: 'Photo — finished timber window',
  badge: { value: '30+', title: 'years at the bench', caption: 'Made in Exampleton' },
};

describe('Hero', () => {
  it('has the page heading', () => {
    render(<Hero {...props} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Timber windows & doors, handmade locally' }),
    ).toBeInTheDocument();
  });

  it('offers both calls to action as links', () => {
    render(<Hero {...props} />);
    expect(screen.getByRole('link', { name: 'Book a free home visit' })).toHaveAttribute(
      'href',
      '#contact',
    );
    expect(screen.getByRole('link', { name: 'Message us on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/447000000000',
    );
  });

  it('opens WhatsApp in a new tab with a safe rel', () => {
    render(<Hero {...props} />);
    const link = screen.getByRole('link', { name: 'Message us on WhatsApp' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('carries both lengths of the eyebrow and lead for the CSS to choose from', () => {
    render(<Hero {...props} />);
    expect(screen.getByText(props.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(props.eyebrowShort)).toBeInTheDocument();
    expect(screen.getByText('Long lead.')).toBeInTheDocument();
    expect(screen.getByText('Short lead.')).toBeInTheDocument();
  });

  it('lists the perks', () => {
    render(<Hero {...props} />);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(props.perks);
  });

  it('shows the photo placeholder caption without an image', () => {
    render(<Hero {...props} />);
    expect(screen.getByText('Photo — finished timber window')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the real photo, loaded eagerly, when given', () => {
    render(<Hero {...props} image={{ src: '/hero.jpg', alt: 'Oak sash window' }} />);
    const photo = screen.getByRole('img', { name: 'Oak sash window' });
    expect(photo).toHaveAttribute('loading', 'eager');
    expect(photo).toHaveAttribute('fetchpriority', 'high');
    expect(screen.queryByText('Photo — finished timber window')).not.toBeInTheDocument();
  });

  it('shows the badge', () => {
    render(<Hero {...props} />);
    expect(screen.getByText('30+')).toBeInTheDocument();
    expect(screen.getByText('years at the bench')).toBeInTheDocument();
    expect(screen.getByText('Made in Exampleton')).toBeInTheDocument();
  });
});
