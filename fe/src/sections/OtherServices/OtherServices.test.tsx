import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OtherServices, type OtherServicesProps } from './OtherServices';

const services = ['Staircases', 'Wardrobes', 'Porches'].map((title) => ({
  title,
  description: `${title} description`,
  photoCaption: `${title} photo`,
}));

const dotsOf = (container: HTMLElement) =>
  container.querySelector('[aria-hidden="true"][class*="dots"]');

const props: OtherServicesProps = {
  eyebrow: 'More of what we do',
  title: 'Other services',
  lead: 'Beyond windows and doors.',
  carouselLabel: 'Other services list',
  services,
};

describe('OtherServices', () => {
  it('is a region named by its heading, anchored for the navigation', () => {
    render(<OtherServices {...props} />);
    const region = screen.getByRole('region', { name: 'Other services' });
    expect(region).toHaveAttribute('id', 'services');
  });

  it('has an h2 for the section and an h3 per service', () => {
    render(<OtherServices {...props} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Other services' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Staircases',
      'Wardrobes',
      'Porches',
    ]);
  });

  it('lists the services', () => {
    render(<OtherServices {...props} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('Beyond windows and doors.')).toBeInTheDocument();
  });

  it('makes the scrolling row a focusable, named region', () => {
    render(<OtherServices {...props} />);
    const track = screen.getByRole('region', { name: 'Other services list' });
    expect(track).toHaveAttribute('tabindex', '0');
  });

  it('hides the position dots from assistive technology', () => {
    const { container } = render(<OtherServices {...props} />);
    const dots = dotsOf(container);
    expect(dots?.children).toHaveLength(3);
  });

  it('marks the first dot as active and follows the scroll position', () => {
    const { container } = render(<OtherServices {...props} />);
    const dots = Array.from(dotsOf(container)?.children ?? []);
    expect(dots[0]?.className).toMatch(/dotActive/);

    const track = screen.getByRole('region', { name: 'Other services list' });
    const items = Array.from(container.querySelectorAll('li'));
    // jsdom has no layout: give the cards positions as a 240px wide row with 14px gaps would.
    items.forEach((item, index) => {
      Object.defineProperty(item, 'offsetLeft', { value: 20 + index * 254, configurable: true });
    });
    track.scrollLeft = 254;
    fireEvent.scroll(track);
    expect(Array.from(dotsOf(container)?.children ?? [])[1]?.className).toMatch(/dotActive/);
  });
});
