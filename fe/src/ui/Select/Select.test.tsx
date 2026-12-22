import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Select } from './Select';

const options = [
  { value: 'windows', label: 'Windows' },
  { value: 'doors', label: 'Doors' },
];

describe('Select', () => {
  it('lists the options', () => {
    render(<Select aria-label="Service" options={options} />);
    expect(screen.getByRole('option', { name: 'Windows' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Doors' })).toBeInTheDocument();
  });

  it('starts on the empty placeholder option when given', () => {
    render(<Select aria-label="Service" options={options} placeholder="Choose a service" />);
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Choose a service' })).toBeInTheDocument();
  });

  it('has no empty option without a placeholder', () => {
    render(<Select aria-label="Service" options={options} />);
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('lets the user choose', async () => {
    render(<Select aria-label="Service" options={options} placeholder="Choose" />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'doors');
    expect(screen.getByRole('combobox')).toHaveValue('doors');
  });

  it('is invalid while required and empty', () => {
    render(<Select aria-label="Service" options={options} placeholder="Choose" required />);
    expect(screen.getByRole('combobox')).toBeInvalid();
  });

  it('hides the decorative chevron from assistive technology', () => {
    const { container } = render(<Select aria-label="Service" options={options} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
