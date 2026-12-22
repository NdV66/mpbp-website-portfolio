import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { getFocusable, useFocusTrap } from './useFocusTrap';

function Trap({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, active);
  return (
    <>
      <button>before</button>
      <div ref={ref}>
        <a href="/one">one</a>
        <button disabled>disabled</button>
        <div hidden>
          <a href="/hidden">hidden</a>
        </div>
        <button>two</button>
      </div>
      <button>after</button>
    </>
  );
}

describe('useFocusTrap', () => {
  it('wraps Tab from the last element to the first', async () => {
    render(<Trap active />);
    screen.getByRole('button', { name: 'two' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'one' })).toHaveFocus();
  });

  it('wraps Shift+Tab from the first element to the last', async () => {
    render(<Trap active />);
    screen.getByRole('link', { name: 'one' }).focus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'two' })).toHaveFocus();
  });

  it('pulls focus back in when it is outside the container', async () => {
    render(<Trap active />);
    screen.getByRole('button', { name: 'before' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'one' })).toHaveFocus();
  });

  it('does nothing while inactive', async () => {
    render(<Trap active={false} />);
    screen.getByRole('button', { name: 'two' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
  });
});

describe('getFocusable', () => {
  it('skips disabled and hidden elements', () => {
    const { container } = render(<Trap active={false} />);
    const region = container.querySelector('div');
    if (!region) throw new Error('region not found');
    expect(getFocusable(region).map((element) => element.textContent)).toEqual(['one', 'two']);
  });
});
