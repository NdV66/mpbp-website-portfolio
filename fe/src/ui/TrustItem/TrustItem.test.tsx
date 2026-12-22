import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrustItem } from './TrustItem';

describe('TrustItem', () => {
  it('shows its text', () => {
    render(<TrustItem>30+ years’ experience</TrustItem>);
    expect(screen.getByText('30+ years’ experience')).toBeInTheDocument();
  });

  it('has a decorative check badge hidden from assistive technology', () => {
    const { container } = render(<TrustItem>Fully insured</TrustItem>);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('merges className and forwards rest props', () => {
    render(
      <TrustItem className="extra" data-testid="item">
        x
      </TrustItem>,
    );
    expect(screen.getByTestId('item')).toHaveClass('extra');
  });
});
