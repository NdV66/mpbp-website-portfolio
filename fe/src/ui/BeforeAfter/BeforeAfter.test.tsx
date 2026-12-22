import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BeforeAfter } from './BeforeAfter';

const props = {
  before: { src: '/before.webp', alt: 'Peeling door' },
  after: { src: '/after.webp', alt: 'Painted door' },
  beforeLabel: 'Before',
  afterLabel: 'After',
};

describe('BeforeAfter', () => {
  it('shows both photos in order, each with its label', () => {
    render(<BeforeAfter {...props} />);
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual([
      'Peeling door',
      'Painted door',
    ]);
    expect(screen.getAllByRole('figure').map((figure) => figure.textContent)).toEqual([
      'Before',
      'After',
    ]);
  });

  it('is not clickable unless asked to be', () => {
    render(<BeforeAfter {...props} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('has one named button over the pair, which takes focus when clicked', async () => {
    const onClick = vi.fn();
    render(<BeforeAfter {...props} enlarge={{ label: 'See all photos', onClick }} />);
    const button = screen.getByRole('button', { name: 'See all photos' });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(button).toHaveFocus();
  });
});
