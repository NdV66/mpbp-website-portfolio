import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StepCard } from './StepCard';

const props = { number: '01', title: 'Free home visit', body: 'We measure up.' };

describe('StepCard', () => {
  it('renders the title as an h3 by default, and can render an h4', () => {
    const { rerender } = render(<StepCard {...props} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Free home visit' })).toBeInTheDocument();
    rerender(<StepCard {...props} headingLevel={4} />);
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
  });

  it('shows the body text', () => {
    render(<StepCard {...props} />);
    expect(screen.getByText('We measure up.')).toBeInTheDocument();
  });

  it('hides the decorative number from assistive technology', () => {
    render(<StepCard {...props} />);
    expect(screen.getByText('01')).toHaveAttribute('aria-hidden', 'true');
  });

  it('merges className and forwards rest props', () => {
    render(<StepCard {...props} className="extra" data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveClass('extra');
  });
});
