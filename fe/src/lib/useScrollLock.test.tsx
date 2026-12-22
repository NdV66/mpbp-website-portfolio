import { render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useScrollLock } from './useScrollLock';

function Lock({ active }: { active: boolean }) {
  useScrollLock(active);
  return null;
}

afterEach(() => {
  document.body.style.overflow = '';
});

describe('useScrollLock', () => {
  it('hides body overflow while active and restores it afterwards', () => {
    document.body.style.overflow = 'auto';
    const { rerender } = render(<Lock active />);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Lock active={false} />);
    expect(document.body.style.overflow).toBe('auto');
  });

  it('restores the overflow when unmounted', () => {
    const { unmount } = render(<Lock active />);
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('leaves the page alone while inactive', () => {
    render(<Lock active={false} />);
    expect(document.body.style.overflow).toBe('');
  });
});
