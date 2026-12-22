import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisitWorkshop, type VisitWorkshopProps } from './VisitWorkshop';

const props: VisitWorkshopProps = {
  eyebrow: 'Made locally',
  title: 'Come and see your joinery being made',
  lead: 'We’re a local family business.',
  photoCaption: 'Photo — workshop',
  locationsLabel: 'Where to find us',
  locations: [
    {
      name: 'Showroom',
      address: 'Hennerton Golf Club, Wargrave',
      hours: 'Mon–Fri 7:30–16:30',
    },
    {
      name: 'Workshop',
      address: 'Example Farm, Exampleton',
      hours: 'Mon–Fri 7:30–16:30',
    },
  ],
  cta: { label: 'Arrange a visit', href: '#contact' },
  directions: { label: 'Get directions to the showroom', href: 'https://maps.example/showroom' },
};

describe('VisitWorkshop', () => {
  it('is a region named by its heading, anchored for links', () => {
    render(<VisitWorkshop {...props} />);
    const region = screen.getByRole('region', { name: 'Come and see your joinery being made' });
    expect(region).toHaveAttribute('id', 'visit');
  });

  it('has an h2 for the section and an h3 per place', () => {
    render(<VisitWorkshop {...props} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(props.title);
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Showroom',
      'Workshop',
    ]);
  });

  it('lists the places with address and hours in a named list', () => {
    render(<VisitWorkshop {...props} />);
    const list = screen.getByRole('list', { name: 'Where to find us' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    const [showroom, workshop] = items;
    if (!showroom || !workshop) throw new Error('places not found');
    expect(within(showroom).getByText('Hennerton Golf Club, Wargrave')).toBeVisible();
    expect(within(workshop).getByText('Mon–Fri 7:30–16:30')).toBeVisible();
  });

  it('offers one directions link, outside the list of places', () => {
    render(<VisitWorkshop {...props} />);
    expect(screen.getByRole('link', { name: 'Get directions to the showroom' })).toHaveAttribute(
      'href',
      'https://maps.example/showroom',
    );
    expect(screen.getAllByRole('link', { name: /directions/ })).toHaveLength(1);
    const list = screen.getByRole('list', { name: 'Where to find us' });
    expect(within(list).queryByRole('link')).not.toBeInTheDocument();
  });

  it('links the call to action', () => {
    render(<VisitWorkshop {...props} />);
    expect(screen.getByRole('link', { name: 'Arrange a visit' })).toHaveAttribute(
      'href',
      '#contact',
    );
  });

  it('shows the placeholder caption, or the real photo with its alt text', () => {
    const { rerender } = render(<VisitWorkshop {...props} />);
    expect(screen.getByText('Photo — workshop')).toBeInTheDocument();
    rerender(<VisitWorkshop {...props} image={{ src: '/w.jpg', alt: 'A joiner at the bench' }} />);
    expect(screen.getByRole('img', { name: 'A joiner at the bench' })).toBeInTheDocument();
  });

  it('hides the decorative pins from assistive technology', () => {
    const { container } = render(<VisitWorkshop {...props} />);
    const pins = container.querySelectorAll('h3 svg');
    expect(pins).toHaveLength(2);
    for (const pin of pins) expect(pin).toHaveAttribute('aria-hidden', 'true');
  });
});
