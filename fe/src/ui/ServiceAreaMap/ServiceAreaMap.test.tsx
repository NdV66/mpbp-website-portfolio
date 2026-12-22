import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceAreaMap } from './ServiceAreaMap';

const names = {
  oxfordshire: 'Oxfordshire',
  berkshire: 'Berkshire',
  hampshire: 'Hampshire',
  buckinghamshire: 'Buckinghamshire',
};
const places = { base: 'Showroom & workshop', oxford: 'Oxford' };

describe('ServiceAreaMap', () => {
  it('is one image named after the counties it shows', () => {
    render(
      <ServiceAreaMap label="Map of Oxfordshire and Berkshire" names={names} places={places} />,
    );
    expect(
      screen.getByRole('img', { name: 'Map of Oxfordshire and Berkshire' }),
    ).toBeInTheDocument();
  });

  it('draws the borders of the neighbours, the four counties and the Thames', () => {
    const { container } = render(<ServiceAreaMap label="Map" names={names} places={places} />);
    const paths = container.querySelectorAll('svg path');
    expect(paths).toHaveLength(6);
    paths.forEach((path) => {
      expect(path.getAttribute('d')?.startsWith('M')).toBe(true);
    });
  });

  it('writes the county names as text, hidden from assistive technology', () => {
    render(<ServiceAreaMap label="Map" names={names} places={places} />);
    for (const name of Object.values(names)) {
      expect(screen.getByText(name)).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('marks the showroom and workshop and Oxford, with their names as hidden text', () => {
    const { container } = render(<ServiceAreaMap label="Map" names={names} places={places} />);
    expect(container.querySelectorAll('svg circle')).toHaveLength(2);
    for (const name of Object.values(places)) {
      expect(screen.getByText(name)).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('keeps the svg out of the accessibility tree and not focusable', () => {
    const { container } = render(<ServiceAreaMap label="Map" names={names} places={places} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('passes a class name on to the panel', () => {
    render(<ServiceAreaMap label="Map" names={names} places={places} className="extra" />);
    expect(screen.getByRole('img')).toHaveClass('extra');
  });
});
