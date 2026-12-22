import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, type ButtonVariant } from './Button';

const VARIANTS: ButtonVariant[] = ['primary', 'accent', 'secondary', 'light', 'whatsapp'];

describe('Button', () => {
  it('renders a button that does not submit forms by default', () => {
    render(<Button>Book</Button>);
    const button = screen.getByRole('button', { name: 'Book' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('allows an explicit submit type', () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit');
  });

  it.each(VARIANTS)('applies the %s variant class', (variant) => {
    render(<Button variant={variant}>Label</Button>);
    expect(screen.getByRole('button').className).toContain(variant);
  });

  it('defaults to the primary variant', () => {
    render(<Button>Label</Button>);
    expect(screen.getByRole('button').className).toContain('primary');
  });

  it('calls onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('can be activated from the keyboard', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Nope
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  describe('as a link', () => {
    it('renders an anchor when href is given', () => {
      render(<Button href="/contact">Contact</Button>);
      const link = screen.getByRole('link', { name: 'Contact' });
      expect(link).toHaveAttribute('href', '/contact');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('keeps the visual variant', () => {
      render(
        <Button href="/x" variant="accent">
          Go
        </Button>,
      );
      expect(screen.getByRole('link').className).toContain('accent');
    });

    it('forwards anchor attributes', () => {
      render(
        <Button href="https://wa.me/" target="_blank" rel="noopener noreferrer">
          Chat
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('icon', () => {
    it('shows no icon by default', () => {
      const { container } = render(<Button>Plain</Button>);
      expect(container.querySelector('svg')).not.toBeInTheDocument();
    });

    it('shows the WhatsApp icon for the whatsapp variant, hidden from assistive tech', () => {
      const { container } = render(<Button variant="whatsapp">Message us</Button>);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('button', { name: 'Message us' })).toBeInTheDocument();
    });

    it('lets the caller hide or override the icon', () => {
      const { container, rerender } = render(
        <Button variant="whatsapp" icon={null}>
          Message us
        </Button>,
      );
      expect(container.querySelector('svg')).not.toBeInTheDocument();
      rerender(<Button icon="arrow">Next</Button>);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  it('can stretch to full width', () => {
    render(<Button fullWidth>Wide</Button>);
    expect(screen.getByRole('button').className).toContain('fullWidth');
  });

  it('merges a custom className', () => {
    render(<Button className="extra">Label</Button>);
    expect(screen.getByRole('button')).toHaveClass('extra');
  });
});
