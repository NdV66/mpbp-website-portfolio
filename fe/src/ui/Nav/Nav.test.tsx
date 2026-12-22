import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Nav } from './Nav';

const items = [
  { label: 'Windows & Doors', href: '#windows-doors' },
  { label: 'Contact', href: '#contact' },
];

describe('Nav', () => {
  it('is a landmark with an accessible name', () => {
    render(<Nav label="Main" items={items} />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('lists every item as a link', () => {
    render(<Nav label="Main" items={items} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
  });

  it('calls onNavigate when a link is clicked', async () => {
    const onNavigate = vi.fn();
    render(<Nav label="Main" items={items} onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole('link', { name: 'Contact' }));
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it('merges className and forwards rest props', () => {
    render(<Nav label="Main" items={items} className="extra" data-testid="nav" />);
    expect(screen.getByTestId('nav')).toHaveClass('extra');
  });
});
