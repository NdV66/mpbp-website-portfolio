import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';
import { iconDefinitions, type IconName } from './icons';

describe('Icon', () => {
  it('is decorative by default (hidden from assistive technology)', () => {
    const { container } = render(<Icon name="arrow" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('exposes an accessible name when a label is given', () => {
    render(<Icon name="whatsapp" label="WhatsApp" />);
    expect(screen.getByRole('img', { name: 'WhatsApp' })).toBeInTheDocument();
  });

  it('strokes with currentColor so it follows the text color', () => {
    const { container } = render(<Icon name="arrow" />);
    expect(container.querySelector('svg')).toHaveAttribute('stroke', 'currentColor');
  });

  it.each(Object.keys(iconDefinitions) as IconName[])('renders the %s icon', (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('viewBox', iconDefinitions[name].viewBox);
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);
    for (const path of container.querySelectorAll('path')) {
      expect(path.getAttribute('d')).toMatch(/^M[\d.\s,MLCZHV-]+$/);
    }
  });

  it('can render at every size', () => {
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
      const { container, unmount } = render(<Icon name="pin" size={size} />);
      expect(container.querySelector('svg')?.getAttribute('class')).toContain(size);
      unmount();
    }
  });

  it('renders the geometry of the chosen icon', () => {
    const { container } = render(<Icon name="whatsapp" />);
    expect(container.querySelectorAll('path')).toHaveLength(2);
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 20 20');
  });

  it('uses the natural size unless overridden', () => {
    const { container, rerender } = render(<Icon name="arrow" />);
    expect(container.querySelector('svg')?.getAttribute('class')).toMatch(/sm/);
    rerender(<Icon name="arrow" size="md" />);
    expect(container.querySelector('svg')?.getAttribute('class')).toMatch(/md/);
  });

  it('merges a custom className', () => {
    const { container } = render(<Icon name="arrow" className="extra" />);
    expect(container.querySelector('svg')).toHaveClass('extra');
  });
});
