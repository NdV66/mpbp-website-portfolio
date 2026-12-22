import { render, screen } from '@testing-library/react';
import type { SyntheticEvent } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterChips } from './FilterChips';

const options = [
  { value: 'all', label: 'All' },
  { value: 'windows', label: 'Windows' },
  { value: 'doors', label: 'Doors' },
];

const chip = (name: string) => screen.getByRole('button', { name });

describe('FilterChips', () => {
  it('is a named group of toggle buttons', () => {
    render(<FilterChips options={options} label="Filter projects" />);
    expect(screen.getByRole('group', { name: 'Filter projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('selects the first option by default', () => {
    render(<FilterChips options={options} label="f" />);
    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Windows')).toHaveAttribute('aria-pressed', 'false');
  });

  it('honours defaultValue', () => {
    render(<FilterChips options={options} label="f" defaultValue="doors" />);
    expect(chip('Doors')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('All')).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches the selection on click and keeps a single selected chip', async () => {
    render(<FilterChips options={options} label="f" />);
    await userEvent.click(chip('Windows'));
    expect(chip('Windows')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('All')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  it('keeps the selection when the selected chip is clicked again', async () => {
    render(<FilterChips options={options} label="f" />);
    await userEvent.click(chip('All'));
    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
  });

  it('reports the new value', async () => {
    const onValueChange = vi.fn();
    render(<FilterChips options={options} label="f" onValueChange={onValueChange} />);
    await userEvent.click(chip('Doors'));
    expect(onValueChange).toHaveBeenCalledWith('doors');
  });

  it('can be driven from outside (controlled)', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <FilterChips options={options} label="f" value="windows" onValueChange={onValueChange} />,
    );
    expect(chip('Windows')).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(chip('Doors'));
    expect(onValueChange).toHaveBeenCalledWith('doors');
    // The parent has not accepted the change yet, so nothing moves.
    expect(chip('Windows')).toHaveAttribute('aria-pressed', 'true');

    rerender(
      <FilterChips options={options} label="f" value="doors" onValueChange={onValueChange} />,
    );
    expect(chip('Doors')).toHaveAttribute('aria-pressed', 'true');
  });

  it('works from the keyboard', async () => {
    render(<FilterChips options={options} label="f" />);
    await userEvent.tab();
    expect(chip('All')).toHaveFocus();
    await userEvent.tab();
    expect(chip('Windows')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(chip('Windows')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(chip('Doors')).toHaveAttribute('aria-pressed', 'true');
  });

  it('never submits a surrounding form', async () => {
    const onSubmit = vi.fn((event: SyntheticEvent) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <FilterChips options={options} label="f" />
      </form>,
    );
    await userEvent.click(chip('Doors'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('merges className and forwards rest props', () => {
    render(<FilterChips options={options} label="f" className="extra" data-testid="chips" />);
    expect(screen.getByTestId('chips')).toHaveClass('extra');
  });
});
