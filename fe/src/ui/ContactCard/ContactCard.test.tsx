import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContactCard } from './ContactCard';

describe('ContactCard', () => {
  it('shows the caption and the value', () => {
    render(<ContactCard icon="phone" label="Phone" value="01234 567890" />);
    expect(screen.getByText('Phone')).toBeInTheDocument();
    expect(screen.getByText('01234 567890')).toBeInTheDocument();
  });

  it('is plain text without an href', () => {
    render(<ContactCard icon="phone" label="Phone" value="01234 567890" />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('is one link with a readable name when it has an href', () => {
    render(<ContactCard icon="mail" label="Email" value="a@b.co" href="mailto:a@b.co" />);
    const link = screen.getByRole('link', { name: 'Email a@b.co' });
    expect(link).toHaveAttribute('href', 'mailto:a@b.co');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens external links in a new tab with a safe rel', () => {
    render(
      <ContactCard
        icon="whatsapp"
        label="WhatsApp"
        value="07000 000000"
        href="https://wa.me/447000000000"
        external
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('hides the decorative icon from assistive technology', () => {
    const { container } = render(<ContactCard icon="phone" label="Phone" value="1" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('merges className and forwards rest props', () => {
    render(<ContactCard icon="phone" label="Phone" value="1" className="extra" data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveClass('extra');
  });
});
