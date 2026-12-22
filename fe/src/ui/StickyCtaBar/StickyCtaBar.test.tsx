import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StickyCtaBar } from './StickyCtaBar';

const props = {
  label: 'Quick contact',
  whatsapp: { label: 'Chat on WhatsApp', href: 'https://wa.me/447000000000' },
  call: { label: 'Call us', href: 'tel:+441234567890' },
  cta: { label: 'Book a free visit', href: '/#contact' },
};

describe('StickyCtaBar', () => {
  it('is a named landmark', () => {
    render(<StickyCtaBar {...props} />);
    expect(screen.getByRole('complementary', { name: 'Quick contact' })).toBeInTheDocument();
  });

  it('gives the icon-only links an accessible name and the right target', () => {
    render(<StickyCtaBar {...props} />);
    expect(screen.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/447000000000',
    );
    expect(screen.getByRole('link', { name: 'Call us' })).toHaveAttribute(
      'href',
      'tel:+441234567890',
    );
  });

  it('renders the main button as a link', () => {
    render(<StickyCtaBar {...props} />);
    expect(screen.getByRole('link', { name: 'Book a free visit' })).toHaveAttribute(
      'href',
      '/#contact',
    );
  });

  it('leaves the phone link out when there is no number yet', () => {
    render(<StickyCtaBar {...props} call={undefined} />);
    expect(screen.queryByRole('link', { name: 'Call us' })).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('merges className on the landmark', () => {
    render(<StickyCtaBar {...props} className="extra" />);
    expect(screen.getByRole('complementary')).toHaveClass('extra');
  });
});
