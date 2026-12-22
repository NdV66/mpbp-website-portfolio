import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';

/** Distance in pixels after which a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 5;

interface Press {
  startX: number;
  startScroll: number;
  pointerId: number;
}

/**
 * Lets a mouse drag a horizontally scrolling row, like a finger does on a phone. Touch and pen
 * already scroll natively, and the keyboard scrolls a focused row with the arrow keys, but a mouse
 * has no scrollbar here (it is hidden by design) and cannot drag a native scroller.
 *
 * Spread the returned `props` on the scrolling element. While dragging, `dragging` is true so the
 * row can drop its scroll snapping (it would fight the drag) and show a grabbing cursor; snapping
 * settles the row on the nearest card when the button is released. A drag that moved is not
 * followed by a click, so links inside the row are not opened by accident.
 */
export function useDragScroll() {
  const press = useRef<Press | null>(null);
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    press.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      pointerId: event.pointerId,
    };
    moved.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = press.current;
    if (!current) return;
    const distance = event.clientX - current.startX;
    if (!moved.current) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      moved.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(current.pointerId);
    }
    event.currentTarget.scrollLeft = current.startScroll - distance;
  };

  const end = (event: PointerEvent<HTMLElement>) => {
    const current = press.current;
    if (!current) return;
    press.current = null;
    if (moved.current && event.currentTarget.hasPointerCapture(current.pointerId)) {
      event.currentTarget.releasePointerCapture(current.pointerId);
    }
    setDragging(false);
  };

  // Runs before the click reaches a link or button in the row: a drag must not activate it.
  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (moved.current) {
      event.preventDefault();
      event.stopPropagation();
      moved.current = false;
    }
  };

  return {
    dragging,
    props: {
      onPointerDown,
      onPointerMove,
      onPointerUp: end,
      onPointerCancel: end,
      onClickCapture,
      // Stops the browser starting its own image or link drag inside the row.
      onDragStart: (event: { preventDefault: () => void }) => {
        event.preventDefault();
      },
    },
  };
}
