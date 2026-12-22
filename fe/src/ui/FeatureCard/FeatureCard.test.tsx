import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FeatureCard } from './FeatureCard';

const props = {
  title: 'Timber Windows',
  description: 'Sash, casement and bespoke designs.',
  features: ['Made to measure', 'Restoration of existing windows'],
  link: { label: 'See window projects', href: '#projects' },
  photoCaption: 'Photo — timber sash windows',
};

describe('FeatureCard', () => {
  it('is an article with the title as an h3 by default', () => {
    render(<FeatureCard {...props} />);
    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Timber Windows' })).toBeInTheDocument();
  });

  it('can render an h2', () => {
    render(<FeatureCard {...props} headingLevel={2} />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('shows the description and one list item per feature', () => {
    render(<FeatureCard {...props} />);
    expect(screen.getByText('Sash, casement and bespoke designs.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(props.features);
  });

  it('hides the decorative check marks from assistive technology', () => {
    const { container } = render(<FeatureCard {...props} />);
    const icons = container.querySelectorAll('li svg');
    expect(icons).toHaveLength(2);
    for (const icon of icons) expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('links to the projects', () => {
    render(<FeatureCard {...props} />);
    expect(screen.getByRole('link', { name: 'See window projects' })).toHaveAttribute(
      'href',
      '#projects',
    );
  });

  it('shows the placeholder caption without an image and the photo with one', () => {
    const { rerender } = render(<FeatureCard {...props} />);
    expect(screen.getByText('Photo — timber sash windows')).toBeInTheDocument();
    rerender(<FeatureCard {...props} image={{ src: '/w.jpg', alt: 'Oak sash windows' }} />);
    expect(screen.getByRole('img', { name: 'Oak sash windows' })).toBeInTheDocument();
    expect(screen.queryByText('Photo — timber sash windows')).not.toBeInTheDocument();
  });

  it('merges className and forwards rest props', () => {
    render(<FeatureCard {...props} className="extra" data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveClass('extra');
  });
});
