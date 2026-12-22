import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Section } from './Section';

describe('Section', () => {
  it('renders a section landmark when labelled', () => {
    render(
      <Section aria-label="Projects">
        <p>hello</p>
      </Section>,
    );
    expect(screen.getByRole('region', { name: 'Projects' })).toBeInTheDocument();
  });

  it('wraps children in a container by default', () => {
    render(
      <Section aria-label="s">
        <p data-testid="child">hello</p>
      </Section>,
    );
    const section = screen.getByRole('region');
    expect(section.firstElementChild).toContainElement(screen.getByTestId('child'));
    expect(section.firstElementChild).not.toBe(screen.getByTestId('child'));
  });

  it('renders children directly when contained is false', () => {
    render(
      <Section aria-label="s" contained={false}>
        <p data-testid="child">hello</p>
      </Section>,
    );
    expect(screen.getByRole('region').firstElementChild).toBe(screen.getByTestId('child'));
  });

  it('applies the tone and merges className', () => {
    render(
      <Section aria-label="s" tone="dark" className="extra">
        x
      </Section>,
    );
    const section = screen.getByRole('region');
    expect(section).toHaveClass('extra');
    expect(section.className).toMatch(/dark/);
  });
});
