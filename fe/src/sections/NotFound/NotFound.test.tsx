import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotFound } from './NotFound';

const props = {
  title: 'Page not found',
  lead: 'This page does not exist.',
  home: { label: 'Back to the home page', href: '/' },
  contact: { label: 'Contact us', href: '/#contact' },
};

describe('NotFound', () => {
  it('owns the page heading and says what happened', () => {
    render(<NotFound {...props} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('This page does not exist.')).toBeInTheDocument();
  });

  it('offers a way home and a way to get in touch', () => {
    render(<NotFound {...props} />);
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/#contact');
  });
});
