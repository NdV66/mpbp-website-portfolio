import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Header, type HeaderProps } from './Header';

const base: HeaderProps = {
  logo: { name: 'MPBP', tagline: 'Bespoke Joinery', href: '/' },
  navLabel: 'Main',
  items: [
    { label: 'Windows & Doors', href: '#windows-doors' },
    { label: 'Contact', href: '#contact' },
  ],
  cta: { label: 'Book a free visit', href: '#contact' },
  menuLabel: 'Menu',
};

const props: HeaderProps = { ...base, skipLink: { label: 'Skip to content', href: '#main' } };

let change: (() => void) | undefined;
let matches = false;

beforeEach(() => {
  change = undefined;
  matches = false;
  document.body.style.overflow = '';
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return matches;
      },
      addEventListener: (_type: string, listener: () => void) => {
        change = listener;
      },
      removeEventListener: () => {
        change = undefined;
      },
    })),
  );
});

const menuButton = () => screen.getByRole('button', { name: 'Menu' });

describe('Header', () => {
  it('has a banner landmark with the logo linking home', () => {
    render(<Header {...props} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'MPBP Bespoke Joinery' })).toHaveAttribute('href', '/');
  });

  it('offers a skip link as the first focusable element', async () => {
    render(<Header {...props} />);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('renders no skip link when none is given', () => {
    render(<Header {...base} />);
    expect(screen.queryByRole('link', { name: 'Skip to content' })).not.toBeInTheDocument();
  });

  it('renders the slot for actions', () => {
    render(<Header {...props} actions={<span>EN</span>} />);
    expect(screen.getByText('EN')).toBeInTheDocument();
  });

  it('scrolls a non-sticky header into view before opening its menu, a sticky one never', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const { rerender } = render(<Header {...props} />);
    await userEvent.click(menuButton());
    expect(scrollIntoView).toHaveBeenCalledOnce();
    await userEvent.click(menuButton());
    scrollIntoView.mockClear();
    rerender(<Header {...props} sticky />);
    await userEvent.click(menuButton());
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  describe('mobile menu', () => {
    it('starts closed', () => {
      render(<Header {...props} />);
      expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
      expect(menuButton()).toHaveAttribute('aria-controls');
      expect(screen.getAllByRole('navigation')).toHaveLength(1);
    });

    it('opens and closes with the button', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getAllByRole('navigation')).toHaveLength(2);
      await userEvent.click(menuButton());
      expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes on Escape and returns focus to the button', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      await userEvent.tab();
      await userEvent.keyboard('{Escape}');
      expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
      expect(menuButton()).toHaveFocus();
    });

    it('closes when a link in it is followed', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      const panel = document.getElementById(menuButton().getAttribute('aria-controls') ?? '');
      if (!panel) throw new Error('panel not found');
      await userEvent.click(within(panel).getByRole('link', { name: 'Contact' }));
      expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    });

    it('locks page scrolling while open and releases it when closed', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      expect(document.body.style.overflow).toBe('hidden');
      await userEvent.click(menuButton());
      expect(document.body.style.overflow).toBe('');
    });

    it('keeps Tab inside the header while open', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      const panel = document.getElementById(menuButton().getAttribute('aria-controls') ?? '');
      if (!panel) throw new Error('panel not found');
      const links = within(panel).getAllByRole('link');
      const last = links[links.length - 1];
      if (!last) throw new Error('no links');
      last.focus();
      await userEvent.tab();
      expect(screen.getByRole('link', { name: 'MPBP Bespoke Joinery' })).toHaveFocus();
    });

    it('closes itself when the window grows to the desktop layout', async () => {
      render(<Header {...props} />);
      await userEvent.click(menuButton());
      matches = true;
      change?.();
      await vi.waitFor(() => {
        expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
      });
    });
  });
});
