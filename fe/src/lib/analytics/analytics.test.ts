import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startAnalytics, stopAnalytics, type AnalyticsWindow } from './analytics';

const ID = 'G-ABC123XYZ9';

/** A stand-in for `window`: each test gets its own, so "already started" is not remembered. */
const fakeWindow = (): AnalyticsWindow => ({ location: { hostname: 'localhost' } });

const googleScripts = () =>
  [...document.head.querySelectorAll('script')].filter((s) => s.src.includes('googletagmanager'));

function clearCookies() {
  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

describe('analytics', () => {
  beforeEach(() => {
    document.head.querySelectorAll('script').forEach((s) => {
      s.remove();
    });
    clearCookies();
  });

  afterEach(clearCookies);

  it('loads nothing until it is started', () => {
    expect(googleScripts()).toHaveLength(0);
  });

  it('adds the Google tag script once, however often it is started', () => {
    const win = fakeWindow();
    startAnalytics(ID, { win, doc: document });
    startAnalytics(ID, { win, doc: document });
    const scripts = googleScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe(`https://www.googletagmanager.com/gtag/js?id=${ID}`);
    expect(scripts[0]?.async).toBe(true);
  });

  it('configures the tag without advertising features, as arguments objects', () => {
    const win = fakeWindow();
    startAnalytics(ID, { win, doc: document });
    const [js, config] = win.dataLayer ?? [];
    expect(Object.prototype.toString.call(js)).toBe('[object Arguments]');
    expect(js?.[0]).toBe('js');
    expect(config?.[0]).toBe('config');
    expect(config?.[1]).toBe(ID);
    expect(config?.[2]).toMatchObject({
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'localhost',
    });
  });

  it('is on again when it is started after it was stopped', () => {
    const win = fakeWindow();
    stopAnalytics(ID, { win, doc: document });
    expect(win[`ga-disable-${ID}`]).toBe(true);
    startAnalytics(ID, { win, doc: document });
    expect(win[`ga-disable-${ID}`]).toBe(false);
  });

  it('switches Google off for this page and removes only its cookies', () => {
    const win = fakeWindow();
    document.cookie = '_ga=GA1.1.123; path=/';
    document.cookie = '_ga_ABC123XYZ9=GS1.1.456; path=/';
    document.cookie = 'other=keep; path=/';
    stopAnalytics(ID, { win, doc: document });
    expect(win[`ga-disable-${ID}`]).toBe(true);
    expect(document.cookie).not.toContain('_ga');
    expect(document.cookie).toContain('other=keep');
  });
});
