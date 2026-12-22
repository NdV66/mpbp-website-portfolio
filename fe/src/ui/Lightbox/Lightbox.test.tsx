import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Lightbox, type LightboxProps } from './Lightbox';

const pictures = [
  { src: '/a.webp', alt: 'First window', caption: 'First' },
  { src: '/b.webp', alt: 'Second window', caption: 'Second' },
  { src: '/c.webp', alt: 'Third window', caption: 'Third' },
];
const labels = { dialog: 'Photo', close: 'Close', previous: 'Previous', next: 'Next' };

function Harness({ items = pictures }: { items?: LightboxProps['pictures'] }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIndex(0);
        }}
      >
        Open
      </button>
      <Lightbox
        pictures={items}
        index={index}
        onIndexChange={setIndex}
        onClose={() => {
          setIndex(null);
        }}
        labels={labels}
        position={(current, total) => `${String(current)} of ${String(total)}`}
      />
    </>
  );
}

async function open(items?: LightboxProps['pictures']) {
  const user = userEvent.setup();
  render(<Harness {...(items && { items })} />);
  await user.click(screen.getByRole('button', { name: 'Open' }));
  return user;
}

describe('Lightbox', () => {
  it('requests no picture while closed', () => {
    render(<Harness />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows the picture with its caption and place in the set', async () => {
    await open();
    expect(screen.getByRole('dialog', { name: 'Photo' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'First window' })).toHaveAttribute('src', '/a.webp');
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
  });

  it('moves with the buttons and the arrow keys, wrapping round', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('3 of 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('img', { name: 'Third window' })).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('img', { name: 'Second window' })).toBeInTheDocument();
  });

  it('moves with a swipe of a finger, but not with a tap', async () => {
    await open();
    const stage = screen.getByRole('img').parentElement;
    if (!stage) throw new Error('stage not found');
    const swipe = (from: number, to: number) => {
      fireEvent.pointerDown(stage, { pointerType: 'touch', clientX: from });
      fireEvent.pointerUp(stage, { pointerType: 'touch', clientX: to });
    };
    swipe(200, 100);
    expect(screen.getByText('2 of 3')).toBeInTheDocument();
    swipe(100, 200);
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
    swipe(100, 110);
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
  });

  it('closes with the button and gives focus back', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });

  it('closes on a click in the empty space, not on the picture', async () => {
    const user = await open();
    await user.click(screen.getByRole('img'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const stage = screen.getByRole('img').parentElement;
    if (!stage) throw new Error('stage not found');
    await user.click(stage);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('locks the page behind it', async () => {
    const user = await open();
    expect(document.body.style.overflow).toBe('hidden');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(document.body.style.overflow).toBe('');
  });

  it('has no previous or next for a single picture', async () => {
    await open(pictures.slice(0, 1));
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull();
  });

  it('tells the caller when the browser closes the dialog, as Esc does', async () => {
    const onClose = vi.fn();
    render(
      <Lightbox
        pictures={pictures}
        index={0}
        onIndexChange={vi.fn()}
        onClose={onClose}
        labels={labels}
        position={() => '1 of 3'}
      />,
    );
    screen.getByRole<HTMLDialogElement>('dialog').close();
    expect(onClose).toHaveBeenCalled();
    await Promise.resolve();
  });
});
