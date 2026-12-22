import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Stack } from './Stack';

describe('Stack', () => {
  it('renders children in a div by default', () => {
    render(
      <Stack data-testid="stack">
        <span>a</span>
        <span>b</span>
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack.tagName).toBe('DIV');
    expect(stack.children).toHaveLength(2);
  });

  it('can render a semantic list', () => {
    render(
      <Stack as="ul">
        <li>one</li>
        <li>two</li>
      </Stack>,
    );
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('maps the gap prop to a spacing token variable', () => {
    render(<Stack data-testid="stack" gap={6} />);
    expect(screen.getByTestId('stack').style.getPropertyValue('--stack-gap')).toBe(
      'var(--space-6)',
    );
  });

  it('defaults the gap and lets callers override style', () => {
    render(<Stack data-testid="stack" style={{ color: 'red' }} />);
    const stack = screen.getByTestId('stack');
    expect(stack.style.getPropertyValue('--stack-gap')).toBe('var(--space-4)');
    expect(stack.style.color).toBe('red');
  });
});
