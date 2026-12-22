import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom does not implement scrolling.
Element.prototype.scrollIntoView = vi.fn();

// ...and pointer capture, which the drag-to-scroll hook uses.
Element.prototype.setPointerCapture = vi.fn();
Element.prototype.hasPointerCapture = vi.fn(() => true);
Element.prototype.releasePointerCapture = vi.fn();

// ...and the modal parts of <dialog>.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function () {
  if (!this.hasAttribute('open')) return;
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(cleanup);
