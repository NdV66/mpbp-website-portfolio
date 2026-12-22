import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Projects, type ProjectsProps } from './Projects';

const make = (id: string, category: string) => ({
  id,
  category,
  title: `Project ${id}`,
  meta: `Town  ·  ${category}`,
  photoCaption: `Photo ${id}`,
});

const props: ProjectsProps = {
  locale: 'en',
  eyebrow: 'Our work',
  title: 'Recent projects',
  filterLabel: 'Filter projects by type',
  filters: [
    { value: 'all', label: 'All' },
    { value: 'windows', label: 'Windows' },
    { value: 'doors', label: 'Doors' },
  ],
  items: [
    ...['w1', 'w2', 'w3', 'w4', 'w5'].map((id) => make(id, 'windows')),
    ...['d1', 'd2', 'd3', 'd4'].map((id) => make(id, 'doors')),
  ],
  showMoreLabel: 'Show more projects',
};

const headings = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const chip = (name: string) => screen.getByRole('button', { name });

describe('Projects', () => {
  it('is a region named by its heading, anchored for the navigation', () => {
    render(<Projects {...props} />);
    expect(screen.getByRole('region', { name: 'Recent projects' })).toHaveAttribute(
      'id',
      'projects',
    );
  });

  it('starts on "All" with the first six projects and a "Show more" button', () => {
    render(<Projects {...props} />);
    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
    expect(headings()).toEqual([
      'Project w1',
      'Project w2',
      'Project w3',
      'Project w4',
      'Project w5',
      'Project d1',
    ]);
    expect(screen.getByRole('button', { name: 'Show more projects' })).toBeInTheDocument();
  });

  it('announces the number of matching projects politely', () => {
    render(<Projects {...props} />);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 9 projects');
  });

  it('filters by category and uses the singular for one project', async () => {
    render(<Projects {...props} items={[make('w1', 'windows'), make('d1', 'doors')]} />);
    await userEvent.click(chip('Doors'));
    expect(chip('Doors')).toHaveAttribute('aria-pressed', 'true');
    expect(headings()).toEqual(['Project d1']);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 project');
  });

  it('shows all projects again with "All"', async () => {
    render(<Projects {...props} />);
    await userEvent.click(chip('Doors'));
    await userEvent.click(chip('All'));
    expect(headings()).toHaveLength(6);
  });

  it('reveals the rest with "Show more" and then removes the button', async () => {
    render(<Projects {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show more projects' }));
    expect(headings()).toHaveLength(9);
    expect(screen.queryByRole('button', { name: 'Show more projects' })).not.toBeInTheDocument();
  });

  it('starts over at six projects when the filter changes', async () => {
    render(<Projects {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show more projects' }));
    await userEvent.click(chip('Windows'));
    expect(headings()).toHaveLength(5);
    await userEvent.click(chip('All'));
    expect(headings()).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Show more projects' })).toBeInTheDocument();
  });

  it('has no "Show more" button when everything fits', () => {
    render(<Projects {...props} items={props.items.slice(0, 2)} />);
    expect(screen.queryByRole('button', { name: 'Show more projects' })).not.toBeInTheDocument();
  });

  it('lists every project as a card with its location line', () => {
    render(<Projects {...props} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getAllByText(/Town\s+·\s+windows/).length).toBeGreaterThan(0);
  });
});
