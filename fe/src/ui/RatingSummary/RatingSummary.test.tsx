import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RatingSummary } from './RatingSummary';

const props = {
  rating: 5,
  ratingText: '5.0 out of 5 on Google',
  details: 'Based on 13 reviews, November 2026',
};

const filledWidth = (container: HTMLElement) =>
  Number(container.querySelector('rect')?.getAttribute('width'));

describe('RatingSummary', () => {
  it('states the rating and its basis as text', () => {
    render(<RatingSummary {...props} />);
    expect(screen.getByText('5.0 out of 5 on Google')).toBeInTheDocument();
    expect(screen.getByText('Based on 13 reviews, November 2026')).toBeInTheDocument();
  });

  it('hides the stars from assistive technology, since the text says the same', () => {
    const { container } = render(<RatingSummary {...props} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('fills the stars in proportion to the rating, without rounding up', () => {
    const { container, rerender } = render(<RatingSummary {...props} />);
    expect(filledWidth(container)).toBe(96);
    rerender(<RatingSummary {...props} rating={4.5} />);
    expect(filledWidth(container)).toBe(4 * 19.5 + 9);
  });

  it('clamps ratings outside 0 to 5', () => {
    const { container, rerender } = render(<RatingSummary {...props} rating={9} />);
    expect(filledWidth(container)).toBe(96);
    rerender(<RatingSummary {...props} rating={-1} />);
    expect(filledWidth(container)).toBe(0);
  });

  it('shows what is passed as children, and merges className and rest props', () => {
    render(
      <RatingSummary {...props} className="extra" data-testid="summary">
        <a href="#reviews">Read them</a>
      </RatingSummary>,
    );
    expect(screen.getByRole('link', { name: 'Read them' })).toBeInTheDocument();
    expect(screen.getByTestId('summary')).toHaveClass('extra');
  });
});
