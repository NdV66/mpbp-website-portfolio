import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from './Logo';

const props = { name: 'MPBP', tagline: 'Bespoke Joinery' };

describe('Logo', () => {
  it('shows the brand name and tagline', () => {
    render(<Logo {...props} />);
    expect(screen.getByText('MPBP')).toBeInTheDocument();
    expect(screen.getByText('Bespoke Joinery')).toBeInTheDocument();
  });

  it('hides the decorative door mark from assistive technology', () => {
    const { container } = render(<Logo {...props} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a plain block without href', () => {
    render(<Logo {...props} data-testid="logo" />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByTestId('logo').tagName).toBe('DIV');
  });

  it('is a link with one readable accessible name when href is given', () => {
    render(<Logo {...props} href="/" />);
    const link = screen.getByRole('link', { name: 'MPBP Bespoke Joinery' });
    expect(link).toHaveAttribute('href', '/');
  });

  it('defaults to the light theme and supports the dark one', () => {
    const { rerender } = render(<Logo {...props} data-testid="logo" />);
    expect(screen.getByTestId('logo').className).toContain('light');
    rerender(<Logo {...props} theme="dark" data-testid="logo" />);
    expect(screen.getByTestId('logo').className).toContain('dark');
  });

  it('merges a custom className', () => {
    render(<Logo {...props} className="extra" data-testid="logo" />);
    expect(screen.getByTestId('logo')).toHaveClass('extra');
  });
});
