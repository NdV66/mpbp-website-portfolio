import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer, type FooterProps } from './Footer';

const props: FooterProps = {
  logo: { name: 'MPBP', tagline: 'Bespoke Joinery', href: '/' },
  description: 'Bespoke timber windows, doors & joinery.',
  columns: [
    { heading: 'Services', compact: true, items: [{ label: 'Windows', href: '#windows' }] },
    {
      heading: 'Showroom',
      items: [{ label: 'Hennerton Golf Club' }, { label: 'Wargrave, RG10 8LT' }],
    },
    {
      heading: 'Contact',
      compact: true,
      items: [
        { label: 'Phone 01XXX XXXXXX', href: 'tel:01000000000' },
        { label: 'Facebook', href: 'https://facebook.com/x', external: true },
      ],
    },
  ],
  legal: '© 2026 MPBP Group Ltd',
  legalLinks: [
    { label: 'Privacy policy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ],
};

describe('Footer', () => {
  it('is a contentinfo landmark', () => {
    render(<Footer {...props} />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('shows the logo (linking home) and the description', () => {
    render(<Footer {...props} />);
    expect(screen.getByRole('link', { name: 'MPBP Bespoke Joinery' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Bespoke timber windows, doors & joinery.')).toBeInTheDocument();
  });

  it('gives every column a heading and its items', () => {
    render(<Footer {...props} />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Services',
      'Showroom',
      'Contact',
    ]);
    expect(screen.getByText('Hennerton Golf Club')).toBeInTheDocument();
  });

  it('renders items with an href as links and the rest as plain text', () => {
    render(<Footer {...props} />);
    expect(screen.getByRole('link', { name: 'Windows' })).toHaveAttribute('href', '#windows');
    expect(screen.queryByRole('link', { name: 'Hennerton Golf Club' })).not.toBeInTheDocument();
  });

  it('opens external links in a new tab with a safe rel', () => {
    render(<Footer {...props} />);
    const link = screen.getByRole('link', { name: 'Facebook' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'Windows' })).not.toHaveAttribute('target');
  });

  it('lists the legal links and the legal line', () => {
    render(<Footer {...props} />);
    expect(screen.getByText('© 2026 MPBP Group Ltd')).toBeInTheDocument();
    const items = screen
      .getAllByRole('list')
      .map((list) => within(list).queryByRole('link', { name: 'Privacy policy' }))
      .filter(Boolean);
    expect(items).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
  });

  it('renders the extra slot', () => {
    render(<Footer {...props} extra={<span>EN | PL</span>} />);
    expect(screen.getByText('EN | PL')).toBeInTheDocument();
  });

  it('merges className', () => {
    render(<Footer {...props} className="extra" />);
    expect(screen.getByRole('contentinfo')).toHaveClass('extra');
  });
});
