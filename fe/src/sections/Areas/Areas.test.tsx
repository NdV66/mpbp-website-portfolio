import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Areas, type AreasProps } from './Areas';

const props: AreasProps = {
  eyebrow: 'Where we work',
  title: 'Serving Berkshire, Oxfordshire, Hampshire & Buckinghamshire',
  lead: 'From our base near Henley-on-Thames.',
  countiesLabel: 'Counties we cover',
  counties: ['Berkshire', 'Oxfordshire', 'Hampshire', 'Buckinghamshire'],
  map: {
    label: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
    names: {
      oxfordshire: 'Oxfordshire',
      berkshire: 'Berkshire',
      hampshire: 'Hampshire',
      buckinghamshire: 'Buckinghamshire',
    },
    places: { base: 'Showroom & workshop', oxford: 'Oxford' },
  },
};

describe('Areas', () => {
  it('is a region named by its heading, anchored for links', () => {
    render(<Areas {...props} />);
    expect(screen.getByRole('region', { name: props.title })).toHaveAttribute('id', 'areas');
  });

  it('has an h2 and the lead', () => {
    render(<Areas {...props} />);
    expect(screen.getByRole('heading', { level: 2, name: props.title })).toBeInTheDocument();
    expect(screen.getByText('From our base near Henley-on-Thames.')).toBeInTheDocument();
  });

  it('lists the counties in a named list', () => {
    render(<Areas {...props} />);
    const list = screen.getByRole('list', { name: 'Counties we cover' });
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(props.counties);
  });

  it('shows the map of the counties, named after them', () => {
    render(<Areas {...props} />);
    expect(screen.getByRole('img', { name: props.map.label })).toBeInTheDocument();
  });
});
