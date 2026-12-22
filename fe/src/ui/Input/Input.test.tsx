import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('is a text input by default and accepts other types', () => {
    const { rerender } = render(<Input aria-label="x" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
    rerender(<Input aria-label="x" type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('lets the user type', async () => {
    render(<Input aria-label="Name" />);
    await userEvent.type(screen.getByRole('textbox'), 'Ada');
    expect(screen.getByRole('textbox')).toHaveValue('Ada');
  });

  it('shows the placeholder and can be disabled', () => {
    render(<Input aria-label="Name" placeholder="Your full name" disabled />);
    expect(screen.getByPlaceholderText('Your full name')).toBeDisabled();
  });

  it('merges className', () => {
    render(<Input aria-label="Name" className="extra" />);
    expect(screen.getByRole('textbox')).toHaveClass('extra');
  });
});
