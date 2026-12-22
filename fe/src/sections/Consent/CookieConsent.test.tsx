import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_STORAGE_KEY, saveConsent } from '@lib/consent';
import { CookieConsent } from './CookieConsent';

const { startAnalytics, stopAnalytics } = vi.hoisted(() => ({
  startAnalytics: vi.fn(),
  stopAnalytics: vi.fn(),
}));
vi.mock('@lib/analytics', () => ({ startAnalytics, stopAnalytics }));

const ID = 'G-ABC123XYZ9';
const banner = {
  label: 'Cookie choices',
  title: 'Cookies on this website',
  body: 'Nothing is sent unless you accept.',
  acceptLabel: 'Accept analytics cookies',
  rejectLabel: 'Reject analytics cookies',
  policy: { label: 'Cookie policy', href: '/cookie-policy' },
};

describe('CookieConsent', () => {
  beforeEach(() => {
    window.localStorage.clear();
    startAnalytics.mockClear();
    stopAnalytics.mockClear();
  });

  it('asks when there is no answer yet, and starts nothing', async () => {
    render(<CookieConsent measurementId={ID} banner={banner} />);
    expect(await screen.findByRole('region', { name: 'Cookie choices' })).toBeVisible();
    expect(startAnalytics).not.toHaveBeenCalled();
    expect(stopAnalytics).not.toHaveBeenCalled();
  });

  it('starts analytics and goes away when the visitor accepts, and remembers it', async () => {
    render(<CookieConsent measurementId={ID} banner={banner} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Accept analytics cookies' }));
    expect(startAnalytics).toHaveBeenCalledWith(ID);
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toContain('granted');
  });

  it('stops analytics and goes away when the visitor rejects, and remembers it', async () => {
    render(<CookieConsent measurementId={ID} banner={banner} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Reject analytics cookies' }));
    expect(stopAnalytics).toHaveBeenCalledWith(ID);
    expect(startAnalytics).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toContain('denied');
  });

  it('does not ask again after a yes, and starts analytics straight away', async () => {
    saveConsent('granted');
    render(<CookieConsent measurementId={ID} banner={banner} />);
    await vi.waitFor(() => {
      expect(startAnalytics).toHaveBeenCalledWith(ID);
    });
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
  });

  it('does not ask again after a no, and keeps analytics off', async () => {
    saveConsent('denied');
    render(<CookieConsent measurementId={ID} banner={banner} />);
    await vi.waitFor(() => {
      expect(stopAnalytics).toHaveBeenCalledWith(ID);
    });
    expect(startAnalytics).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull();
  });
});
