import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('lets the user type several lines', async () => {
    render(<Textarea aria-label="Project" />);
    await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b');
    expect(screen.getByRole('textbox')).toHaveValue('a\nb');
  });

  it('defaults to four rows and accepts others', () => {
    const { rerender } = render(<Textarea aria-label="Project" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '4');
    rerender(<Textarea aria-label="Project" rows={8} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '8');
  });

  it('merges className', () => {
    render(<Textarea aria-label="Project" className="extra" />);
    expect(screen.getByRole('textbox')).toHaveClass('extra');
  });
});
