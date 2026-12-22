import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrustBar } from './TrustBar';

const items = ['30+ years’ experience', 'Fully insured', 'Free initial visit & quote'];

describe('TrustBar', () => {
  it('lists every point', () => {
    render(<TrustBar items={items} />);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(items);
  });

  it('is one list, so assistive technology announces the count', () => {
    render(<TrustBar items={items} />);
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('renders an empty list without crashing', () => {
    render(<TrustBar items={[]} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('shows the small print under the list only when there is one', () => {
    const { rerender } = render(<TrustBar items={items} />);
    expect(screen.queryByText('* Only on finished products.')).not.toBeInTheDocument();
    rerender(<TrustBar items={items} note="* Only on finished products." />);
    expect(screen.getByText('* Only on finished products.')).toBeInTheDocument();
  });
});
