import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConsentSettings } from './ConsentSettings';
import { CookieConsent } from './CookieConsent';

const { startAnalytics, stopAnalytics } = vi.hoisted(() => ({
  startAnalytics: vi.fn(),
  stopAnalytics: vi.fn(),
}));
vi.mock('@lib/analytics', () => ({ startAnalytics, stopAnalytics }));

const ID = 'G-ABC123XYZ9';
const settings = {
  measurementId: ID,
  label: 'Analytics cookies',
  status: {
    granted: 'Analytics cookies are on.',
    denied: 'Analytics cookies are off.',
    unset: 'You have not made a choice yet.',
  },
  acceptLabel: 'Accept analytics cookies',
  rejectLabel: 'Reject analytics cookies',
};

describe('ConsentSettings', () => {
  beforeEach(() => {
    window.localStorage.clear();
    startAnalytics.mockClear();
    stopAnalytics.mockClear();
  });

  it('is a named group with both choices', async () => {
    render(<ConsentSettings {...settings} />);
    const group = screen.getByRole('group', { name: 'Analytics cookies' });
    expect(group).toBeVisible();
    expect(screen.getByRole('button', { name: 'Accept analytics cookies' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reject analytics cookies' })).toBeVisible();
    expect(await screen.findByText('You have not made a choice yet.')).toBeVisible();
  });

  it('announces the status as a polite live region', async () => {
    render(<ConsentSettings {...settings} />);
    expect(await screen.findByRole('status')).toHaveTextContent('You have not made a choice yet.');
  });

  it('turns analytics on and says so', async () => {
    render(<ConsentSettings {...settings} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept analytics cookies' }));
    expect(await screen.findByText('Analytics cookies are on.')).toBeVisible();
    expect(startAnalytics).toHaveBeenCalledWith(ID);
  });

  it('turns analytics off again, removing its cookies, and says so', async () => {
    render(<ConsentSettings {...settings} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept analytics cookies' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reject analytics cookies' }));
    expect(await screen.findByText('Analytics cookies are off.')).toBeVisible();
    expect(stopAnalytics).toHaveBeenCalledWith(ID);
  });

  it('follows an answer given in the banner, and the banner follows this one', async () => {
    render(
      <>
        <CookieConsent
          measurementId={ID}
          banner={{
            label: 'Cookie choices',
            title: 'Cookies',
            body: 'Body.',
            acceptLabel: 'Accept in banner',
            rejectLabel: 'Reject in banner',
            policy: { label: 'Cookie policy', href: '/cookie-policy' },
          }}
        />
        <ConsentSettings {...settings} />
      </>,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Accept in banner' }));
    expect(await screen.findByText('Analytics cookies are on.')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Reject analytics cookies' }));
    expect(await screen.findByText('Analytics cookies are off.')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
  });
});
