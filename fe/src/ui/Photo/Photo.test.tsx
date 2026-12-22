import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Photo } from './Photo';

describe('Photo placeholder', () => {
  it('shows the caption describing the needed photo and no image', () => {
    render(<Photo caption="Photo — timber sash window" />);
    expect(screen.getByText('Photo — timber sash window')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('hides the camera icon from assistive technology', () => {
    const { container } = render(<Photo caption="Photo" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies the aspect ratio, default 4 / 3', () => {
    const { container, rerender } = render(<Photo caption="x" />);
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.style.aspectRatio).toBe('4 / 3');
    rerender(<Photo caption="x" ratio="5 / 4" />);
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe('5 / 4');
  });

  it('maps radius to a token variable, square by default', () => {
    const { container, rerender } = render(<Photo caption="x" />);
    const radius = () =>
      (container.firstElementChild as HTMLElement).style.getPropertyValue('--photo-radius');
    expect(radius()).toBe('0');
    rerender(<Photo caption="x" radius="xl" />);
    expect(radius()).toBe('var(--radius-xl)');
    rerender(<Photo caption="x" radius="3xl" />);
    expect(radius()).toBe('var(--radius-3xl)');
  });

  it('merges className and forwards rest props', () => {
    render(<Photo caption="x" className="extra" data-testid="frame" />);
    expect(screen.getByTestId('frame')).toHaveClass('extra');
  });
});

describe('Photo image', () => {
  it('renders an image with its alt text', () => {
    render(<Photo src="/a.jpg" alt="Oak sash windows in Henley" />);
    const image = screen.getByRole('img', { name: 'Oak sash windows in Henley' });
    expect(image).toHaveAttribute('src', '/a.jpg');
  });

  it('is lazy and async-decoded by default, but can load eagerly (hero)', () => {
    const { rerender } = render(<Photo src="/a.jpg" alt="a" />);
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
    expect(screen.getByRole('img')).toHaveAttribute('decoding', 'async');
    rerender(<Photo src="/a.jpg" alt="a" loading="eager" />);
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager');
  });

  it('supports responsive images', () => {
    render(
      <Photo src="/a-800.jpg" srcSet="/a-400.jpg 400w, /a-800.jpg 800w" sizes="50vw" alt="a" />,
    );
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('srcset', '/a-400.jpg 400w, /a-800.jpg 800w');
    expect(image).toHaveAttribute('sizes', '50vw');
  });

  it('allows an empty alt for decorative images', () => {
    const { container } = render(<Photo src="/a.jpg" alt="" />);
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('keeps the frame ratio and puts className on the frame', () => {
    const { container } = render(<Photo src="/a.jpg" alt="a" ratio="1 / 1" className="extra" />);
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.style.aspectRatio).toBe('1 / 1');
    expect(frame).toHaveClass('extra');
  });

  it('does not render a caption pill', () => {
    const { container } = render(<Photo src="/a.jpg" alt="a" />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('requires alt at compile time', () => {
    // @ts-expect-error alt is mandatory when a real image is given
    render(<Photo src="/a.jpg" />);
  });
});

describe('Photo with responsive sources', () => {
  it('passes the sizes on and keeps the chosen part in view', () => {
    render(
      <Photo
        src="/a.webp"
        srcSet="/a.webp 480w, /b.webp 900w"
        sizes="100vw"
        alt="A window"
        position="center 80%"
      />,
    );
    const image = screen.getByRole('img', { name: 'A window' });
    expect(image).toHaveAttribute('srcset', '/a.webp 480w, /b.webp 900w');
    expect(image).toHaveAttribute('sizes', '100vw');
    expect(image.getAttribute('style')).toContain('object-position: center 80%');
  });

  it('adds no inline style without a position', () => {
    render(<Photo src="/a.webp" alt="A window" />);
    expect(screen.getByRole('img', { name: 'A window' })).not.toHaveAttribute('style');
  });
});
