import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceCard } from './ServiceCard';

const props = {
  title: 'Staircases',
  description: 'Bespoke stairs in oak.',
  photoCaption: 'Photo — staircase',
};

describe('ServiceCard', () => {
  it('shows the title as an h3 and the description', () => {
    render(<ServiceCard {...props} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Staircases' })).toBeInTheDocument();
    expect(screen.getByText('Bespoke stairs in oak.')).toBeInTheDocument();
  });

  it('shows the placeholder caption when there is no image', () => {
    render(<ServiceCard {...props} />);
    expect(screen.getByText('Photo — staircase')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the real photo with its alt text when given', () => {
    render(<ServiceCard {...props} image={{ src: '/stairs.jpg', alt: 'Oak staircase' }} />);
    expect(screen.getByRole('img', { name: 'Oak staircase' })).toHaveAttribute(
      'src',
      '/stairs.jpg',
    );
    expect(screen.queryByText('Photo — staircase')).not.toBeInTheDocument();
  });

  it('can render an h4', () => {
    render(<ServiceCard {...props} headingLevel={4} />);
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
  });

  it('merges className and forwards rest props', () => {
    render(<ServiceCard {...props} className="extra" data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveClass('extra');
  });
});
