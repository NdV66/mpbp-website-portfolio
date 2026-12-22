import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { classNames } from '@lib/classNames';
import { useScrollLock } from '@lib/useScrollLock';
import { Icon } from '../Icon';
import styles from './Lightbox.module.css';

export interface LightboxPicture {
  /** The large version; it is requested only while the picture is shown. */
  src: string;
  alt: string;
  caption: string;
}

export interface LightboxProps {
  pictures: readonly LightboxPicture[];
  /** The picture shown, or null when closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Accessible name of the dialog and of its controls, already translated. */
  labels: { dialog: string; close: string; previous: string; next: string };
  /** Where the picture is in the set, already translated, e.g. "2 of 9". */
  position: (current: number, total: number) => string;
}

/** A finger movement shorter than this is a tap, not a swipe. */
const SWIPE_DISTANCE = 50;

/**
 * Full-screen view of one picture out of a set, on a native modal `<dialog>`: focus stays inside,
 * Esc closes it and focus returns to what opened it. Arrow keys, buttons and a swipe move between
 * pictures, wrapping round at both ends.
 */
export function Lightbox({
  pictures,
  index,
  onIndexChange,
  onClose,
  labels,
  position,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const picture = index === null ? undefined : pictures[index];
  const open = picture !== undefined;
  const many = pictures.length > 1;

  useScrollLock(open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  const move = (step: number) => {
    if (index === null || !many) return;
    onIndexChange((index + step + pictures.length) % pictures.length);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  };

  // The empty space around the picture closes the view, like a backdrop.
  const onClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose();
  };

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.pointerType === 'mouse' ? null : event.clientX;
  };

  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) >= SWIPE_DISTANCE) move(distance > 0 ? -1 : 1);
  };

  return (
    // The dialog element handles Esc itself; the key handler only adds the arrows.
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={labels.dialog}
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      {picture && index !== null && (
        <>
          <div className={styles.top}>
            <p className={styles.position} aria-live="polite">
              {position(index + 1, pictures.length)}
            </p>
            <button
              type="button"
              className={styles.button}
              aria-label={labels.close}
              onClick={onClose}
            >
              <Icon name="close" />
            </button>
          </div>
          {/* Pointer-only shortcuts: the keyboard has Esc and the arrow keys. */}
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <div
            className={styles.stage}
            onClick={onClick}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          >
            <img className={styles.image} src={picture.src} alt={picture.alt} draggable={false} />
          </div>
          <div className={styles.bar}>
            {many && (
              <button
                type="button"
                className={classNames(styles.button, styles.previous)}
                aria-label={labels.previous}
                onClick={() => {
                  move(-1);
                }}
              >
                <Icon name="arrow" />
              </button>
            )}
            <p className={styles.caption}>{picture.caption}</p>
            {many && (
              <button
                type="button"
                className={styles.button}
                aria-label={labels.next}
                onClick={() => {
                  move(1);
                }}
              >
                <Icon name="arrow" />
              </button>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
