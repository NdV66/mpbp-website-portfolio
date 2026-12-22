import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDragScroll } from './useDragScroll';

function Row({ onLink }: { onLink?: () => void }) {
  const { dragging, props } = useDragScroll();
  return (
    <div data-testid="row" data-dragging={dragging} {...props}>
      <a href="#x" onClick={onLink}>
        card
      </a>
    </div>
  );
}

const row = () => screen.getByTestId('row');

const press = (x: number, init: Partial<PointerEventInit> = {}) => {
  fireEvent.pointerDown(row(), {
    pointerId: 1,
    pointerType: 'mouse',
    button: 0,
    clientX: x,
    ...init,
  });
};
const move = (x: number) => {
  fireEvent.pointerMove(row(), { pointerId: 1, pointerType: 'mouse', clientX: x });
};
const release = () => {
  fireEvent.pointerUp(row(), { pointerId: 1, pointerType: 'mouse' });
};

describe('useDragScroll', () => {
  it('scrolls the row with the mouse, in the opposite direction of the drag', () => {
    render(<Row />);
    row().scrollLeft = 100;
    press(300);
    move(250);
    expect(row().scrollLeft).toBe(150);
    move(380);
    expect(row().scrollLeft).toBe(20);
  });

  it('marks the row as dragging only once the mouse has really moved, and until release', () => {
    render(<Row />);
    press(300);
    expect(row()).toHaveAttribute('data-dragging', 'false');
    move(298);
    expect(row()).toHaveAttribute('data-dragging', 'false');
    move(280);
    expect(row()).toHaveAttribute('data-dragging', 'true');
    release();
    expect(row()).toHaveAttribute('data-dragging', 'false');
  });

  it('does nothing for touch and pen, which already scroll natively', () => {
    render(<Row />);
    row().scrollLeft = 100;
    press(300, { pointerType: 'touch' });
    move(200);
    expect(row().scrollLeft).toBe(100);
  });

  it('ignores the right mouse button', () => {
    render(<Row />);
    row().scrollLeft = 100;
    press(300, { button: 2 });
    move(200);
    expect(row().scrollLeft).toBe(100);
  });

  it('stops scrolling after the button is released', () => {
    render(<Row />);
    press(300);
    move(200);
    release();
    row().scrollLeft = 500;
    move(100);
    expect(row().scrollLeft).toBe(500);
  });

  it('does not follow a drag with a click on a link inside the row', () => {
    const onLink = vi.fn();
    render(<Row onLink={onLink} />);
    press(300);
    move(200);
    release();
    fireEvent.click(screen.getByRole('link'));
    expect(onLink).not.toHaveBeenCalled();
  });

  it('still lets a plain click through', () => {
    const onLink = vi.fn();
    render(<Row onLink={onLink} />);
    press(300);
    move(301);
    release();
    fireEvent.click(screen.getByRole('link'));
    expect(onLink).toHaveBeenCalledOnce();
  });

  it('stops the browser from starting its own drag inside the row', () => {
    render(<Row />);
    const notCancelled = fireEvent.dragStart(row());
    expect(notCancelled).toBe(false);
  });
});
