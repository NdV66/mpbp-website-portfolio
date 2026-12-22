import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProjectCard } from './ProjectCard';

const props = {
  title: 'Sash windows, oak',
  meta: 'Henley-on-Thames · Windows',
  photoCaption: 'Photo — project',
};

describe('ProjectCard', () => {
  it('shows the title as an h3 and the meta line', () => {
    render(<ProjectCard {...props} />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Sash windows, oak' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Henley-on-Thames · Windows')).toBeInTheDocument();
  });

  it('shows the placeholder caption when there is no image', () => {
    render(<ProjectCard {...props} />);
    expect(screen.getByText('Photo — project')).toBeInTheDocument();
  });

  it('shows the real photo with its alt text when given', () => {
    render(<ProjectCard {...props} image={{ src: '/p.jpg', alt: 'Oak sash windows' }} />);
    expect(screen.getByRole('img', { name: 'Oak sash windows' })).toBeInTheDocument();
    expect(screen.queryByText('Photo — project')).not.toBeInTheDocument();
  });

  it('focuses the enlarge button when clicked, as Safari does not, then opens the photo', () => {
    const onClick = vi.fn();
    render(
      <ProjectCard
        {...props}
        image={{ src: '/p.jpg', alt: 'Oak sash windows' }}
        enlarge={{ label: 'Enlarge photo', onClick }}
      />,
    );
    const button = screen.getByRole('button', { name: 'Enlarge photo' });
    // fireEvent, unlike a real click in most browsers, does not move focus by itself.
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('can render an h4', () => {
    render(<ProjectCard {...props} headingLevel={4} />);
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
  });

  it('merges className and forwards rest props', () => {
    render(<ProjectCard {...props} className="extra" data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveClass('extra');
  });
});
