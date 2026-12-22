import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CookieBanner } from './CookieBanner';

const props = {
  label: 'Cookie choices',
  title: 'Cookies on this website',
  body: 'We would like to use analytics cookies. Nothing is sent unless you accept.',
  acceptLabel: 'Accept analytics cookies',
  rejectLabel: 'Reject',
  policy: { label: 'Cookie policy', href: '/cookie-policy' },
  onAccept: () => undefined,
  onReject: () => undefined,
};

describe('CookieBanner', () => {
  it('is a named region with a heading and the explanation', () => {
    render(<CookieBanner {...props} />);
    expect(screen.getByRole('region', { name: 'Cookie choices' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Cookies on this website' }),
    ).toBeVisible();
    expect(screen.getByText(/Nothing is sent unless you accept/)).toBeVisible();
  });

  it('links to the cookie policy', () => {
    render(<CookieBanner {...props} />);
    expect(screen.getByRole('link', { name: 'Cookie policy' })).toHaveAttribute(
      'href',
      '/cookie-policy',
    );
  });

  it('tells the owner which button was pressed', async () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    render(<CookieBanner {...props} onAccept={onAccept} onReject={onReject} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Accept analytics cookies' }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('gives both answers the same kind of button, so rejecting is as easy as accepting', () => {
    render(<CookieBanner {...props} />);
    const [reject, accept] = screen.getAllByRole('button');
    expect(reject?.className).toBe(accept?.className);
  });

  it('does not take focus', () => {
    render(<CookieBanner {...props} />);
    expect(document.body).toHaveFocus();
  });
});
