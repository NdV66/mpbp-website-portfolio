import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is a checkbox named by its label', () => {
    render(<Checkbox>I agree</Checkbox>);
    expect(screen.getByRole('checkbox', { name: 'I agree' })).not.toBeChecked();
  });

  it('toggles when the label is clicked', async () => {
    render(<Checkbox>I agree</Checkbox>);
    await userEvent.click(screen.getByText('I agree'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('toggles from the keyboard', async () => {
    render(<Checkbox>I agree</Checkbox>);
    await userEvent.tab();
    expect(screen.getByRole('checkbox')).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('supports required, disabled and aria attributes', () => {
    render(
      <Checkbox required disabled aria-describedby="why">
        I agree
      </Checkbox>,
    );
    const box = screen.getByRole('checkbox');
    expect(box).toBeRequired();
    expect(box).toBeDisabled();
    expect(box).toHaveAttribute('aria-describedby', 'why');
  });

  it('allows a link inside the label', () => {
    render(
      <Checkbox>
        I agree to the <a href="/privacy">privacy policy</a>
      </Checkbox>,
    );
    expect(screen.getByRole('link', { name: 'privacy policy' })).toBeInTheDocument();
  });

  it('hides the decorative box from assistive technology', () => {
    const { container } = render(<Checkbox>I agree</Checkbox>);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
