import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextLink } from './TextLink';

describe('TextLink', () => {
  it('renders a link with the given href and label', () => {
    render(<TextLink href="/projects">See window projects</TextLink>);
    const link = screen.getByRole('link', { name: 'See window projects' });
    expect(link).toHaveAttribute('href', '/projects');
  });

  it('shows the arrow icon by default, hidden from assistive tech', () => {
    const { container } = render(<TextLink href="/x">Go</TextLink>);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('link', { name: 'Go' })).toBeInTheDocument();
  });

  it('can hide the icon', () => {
    const { container } = render(
      <TextLink href="/x" icon={null}>
        Go
      </TextLink>,
    );
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('adds rel="noopener noreferrer" to links that open a new tab', () => {
    render(
      <TextLink href="https://example.com" target="_blank">
        Out
      </TextLink>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('respects an explicit rel', () => {
    render(
      <TextLink href="https://example.com" target="_blank" rel="noopener">
        Out
      </TextLink>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener');
  });

  it('does not add rel to same-tab links', () => {
    render(<TextLink href="/x">In</TextLink>);
    expect(screen.getByRole('link')).not.toHaveAttribute('rel');
  });

  it('merges a custom className', () => {
    render(
      <TextLink href="/x" className="extra">
        Go
      </TextLink>,
    );
    expect(screen.getByRole('link')).toHaveClass('extra');
  });
});
