import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HowWeWork, type HowWeWorkProps } from './HowWeWork';

const props: HowWeWorkProps = {
  eyebrow: 'How we work',
  title: 'From first visit to fitting',
  lead: 'Three simple steps.',
  steps: [
    { title: 'Free home visit', body: 'We measure up.' },
    { title: 'Made in our workshop', body: 'We handmake everything.' },
    { title: 'Fitted at your home', body: 'Our own team installs it.' },
  ],
  timing: 'Timing depends on the job.',
  timingShort: 'Windows take 8–10 weeks.',
};

describe('HowWeWork', () => {
  it('is a region named by its heading, anchored for the navigation', () => {
    render(<HowWeWork {...props} />);
    const region = screen.getByRole('region', { name: 'From first visit to fitting' });
    expect(region).toHaveAttribute('id', 'process');
  });

  it('has an h2 for the section and an h3 per step', () => {
    render(<HowWeWork {...props} />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'From first visit to fitting' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Free home visit',
      'Made in our workshop',
      'Fitted at your home',
    ]);
  });

  it('is an ordered list, so the sequence is announced', () => {
    render(<HowWeWork {...props} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  });

  it('numbers the steps 01, 02, 03', () => {
    render(<HowWeWork {...props} />);
    expect(['01', '02', '03'].map((number) => screen.getByText(number))).toHaveLength(3);
  });

  it('shows the lead and both lengths of the timing note', () => {
    render(<HowWeWork {...props} />);
    expect(screen.getByText('Three simple steps.')).toBeInTheDocument();
    expect(screen.getByText('Timing depends on the job.')).toBeInTheDocument();
    expect(screen.getByText('Windows take 8–10 weeks.')).toBeInTheDocument();
  });
});
