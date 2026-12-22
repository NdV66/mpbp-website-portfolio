import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectionHead } from './SectionHead';

describe('SectionHead', () => {
  it('renders the title as an h2 by default', () => {
    render(<SectionHead title="Windows & Doors" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Windows & Doors' })).toBeInTheDocument();
  });

  it('can render an h3', () => {
    render(<SectionHead title="Sub" headingLevel={3} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Sub' })).toBeInTheDocument();
  });

  it('shows the eyebrow and lead only when given', () => {
    const { rerender } = render(<SectionHead title="T" />);
    expect(screen.queryByText('Our speciality')).not.toBeInTheDocument();
    rerender(<SectionHead title="T" eyebrow="Our speciality" lead="Made to measure." />);
    expect(screen.getByText('Our speciality')).toBeInTheDocument();
    expect(screen.getByText('Made to measure.')).toBeInTheDocument();
  });

  it('renders extra content on the right', () => {
    render(
      <SectionHead title="T">
        <a href="/x">More</a>
      </SectionHead>,
    );
    expect(screen.getByRole('link', { name: 'More' })).toBeInTheDocument();
  });

  it('gives the heading an id for aria-labelledby', () => {
    render(
      <section aria-labelledby="projects-title">
        <SectionHead title="Recent projects" titleId="projects-title" />
      </section>,
    );
    expect(screen.getByRole('region', { name: 'Recent projects' })).toBeInTheDocument();
  });

  it('merges className and forwards rest props', () => {
    render(<SectionHead title="T" className="extra" data-testid="head" />);
    expect(screen.getByTestId('head')).toHaveClass('extra');
  });
});
