import { useCallback, useState, type RefObject, type UIEvent } from 'react';

/**
 * Index of the card a scroll-snapping row is showing, for "position" dots.
 * Attach `onScroll` to the scrolling element and pass a ref to the list holding the cards.
 * The active card is the one whose left edge is nearest the scroll position.
 */
export function useSnapIndex(listRef: RefObject<HTMLElement | null>): {
  active: number;
  onScroll: (event: UIEvent<HTMLElement>) => void;
} {
  const [active, setActive] = useState(0);

  const onScroll = useCallback(
    (event: UIEvent<HTMLElement>) => {
      const scrolled = event.currentTarget.scrollLeft;
      const items = Array.from(listRef.current?.children ?? []) as HTMLElement[];
      const first = items[0];
      if (!first) return;
      const origin = first.offsetLeft;
      let nearest = 0;
      let distance = Infinity;
      items.forEach((item, index) => {
        const gap = Math.abs(item.offsetLeft - origin - scrolled);
        if (gap < distance) {
          distance = gap;
          nearest = index;
        }
      });
      setActive(nearest);
    },
    [listRef],
  );

  return { active, onScroll };
}
