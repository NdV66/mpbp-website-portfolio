import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AreaChip } from './AreaChip';

describe('AreaChip', () => {
  it('shows the area name', () => {
    render(<AreaChip>Berkshire</AreaChip>);
    expect(screen.getByText('Berkshire')).toBeInTheDocument();
  });

  it('merges className and forwards rest props', () => {
    render(
      <AreaChip className="extra" data-testid="chip">
        Hampshire
      </AreaChip>,
    );
    expect(screen.getByTestId('chip')).toHaveClass('extra');
  });
});
