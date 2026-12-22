import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoNote } from './InfoNote';

describe('InfoNote', () => {
  it('shows its text', () => {
    render(<InfoNote>Windows usually take 8–10 weeks.</InfoNote>);
    expect(screen.getByText('Windows usually take 8–10 weeks.')).toBeInTheDocument();
  });

  it('shows a decorative icon only when asked', () => {
    const { container, rerender } = render(<InfoNote>Text</InfoNote>);
    expect(container.querySelector('svg')).toBeNull();
    rerender(<InfoNote icon="clock">Text</InfoNote>);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('merges className on the wrapper and forwards rest props to the text', () => {
    const { container } = render(
      <InfoNote className="extra" data-testid="text">
        Text
      </InfoNote>,
    );
    expect(container.firstElementChild).toHaveClass('extra');
    expect(screen.getByTestId('text').tagName).toBe('P');
  });
});
