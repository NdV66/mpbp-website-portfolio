import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useSnapIndex } from './useSnapIndex';

function Row({ cards }: { cards: number }) {
  const listRef = useRef<HTMLUListElement>(null);
  const { active, onScroll } = useSnapIndex(listRef);
  return (
    <div data-testid="scroller" onScroll={onScroll}>
      <ul ref={listRef}>
        {Array.from({ length: cards }, (_, index) => (
          <li key={index}>{index}</li>
        ))}
      </ul>
      <output data-testid="active">{active}</output>
    </div>
  );
}

/** jsdom has no layout: give each card the position a 240px wide row with 14px gaps would. */
const layOut = (pitch: number) => {
  screen.getAllByRole('listitem').forEach((item, index) => {
    Object.defineProperty(item, 'offsetLeft', { value: 20 + index * pitch, configurable: true });
  });
};

const scrollTo = (left: number) => {
  const scroller = screen.getByTestId('scroller');
  scroller.scrollLeft = left;
  fireEvent.scroll(scroller);
};

describe('useSnapIndex', () => {
  it('starts on the first card', () => {
    render(<Row cards={3} />);
    expect(screen.getByTestId('active')).toHaveTextContent('0');
  });

  it('follows the scroll position, snapping to the nearest card', () => {
    render(<Row cards={4} />);
    layOut(254);
    scrollTo(254);
    expect(screen.getByTestId('active')).toHaveTextContent('1');
    scrollTo(254 * 3);
    expect(screen.getByTestId('active')).toHaveTextContent('3');
    scrollTo(100);
    expect(screen.getByTestId('active')).toHaveTextContent('0');
    scrollTo(160);
    expect(screen.getByTestId('active')).toHaveTextContent('1');
  });

  it('ignores a row with no cards', () => {
    render(<Row cards={0} />);
    scrollTo(50);
    expect(screen.getByTestId('active')).toHaveTextContent('0');
  });
});
