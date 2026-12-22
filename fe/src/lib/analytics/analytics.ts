import { GOOGLE_TAG_ORIGIN } from '../../config/analytics';

/** The parts of `window` we touch, so a test can stand in for it. */
export interface AnalyticsWindow {
  location: { hostname: string };
  /** The queue of commands `gtag.js` takes over once it has loaded. */
  dataLayer?: IArguments[] | undefined;
  gtag?: ((...args: unknown[]) => void) | undefined;
  /** Google's own switch: `window['ga-disable-G-XXXX'] = true` stops that property. */
  [disableFlag: `ga-disable-${string}`]: boolean | undefined;
}

export interface AnalyticsEnv {
  win: AnalyticsWindow;
  doc: Document;
}

const defaultEnv = (): AnalyticsEnv => ({
  win: window as unknown as AnalyticsWindow,
  doc: document,
});

const loaded = new WeakSet<AnalyticsWindow>();

/**
 * Starts Google Analytics. Call it only after the visitor said yes: until then nothing is
 * requested from Google at all (consent mode "basic"). Safe to call again.
 *
 * Advertising features are off: no Google signals, no ad personalisation. The cookie is kept to
 * this host, so it is not shared with other subdomains of the same domain.
 */
export function startAnalytics(measurementId: string, env: AnalyticsEnv = defaultEnv()): void {
  const { win, doc } = env;
  win[`ga-disable-${measurementId}`] = false;
  if (loaded.has(win)) return;
  loaded.add(win);

  win.dataLayer = win.dataLayer ?? [];
  // gtag.js recognises its commands by their type: they must be `arguments` objects, not arrays.
  win.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params -- see above
    win.dataLayer?.push(arguments);
  };
  win.gtag('js', new Date());
  win.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: win.location.hostname,
  });

  const script = doc.createElement('script');
  script.async = true;
  script.src = `${GOOGLE_TAG_ORIGIN}/gtag/js?id=${encodeURIComponent(measurementId)}`;
  doc.head.append(script);
}

/** The cookies Google Analytics 4 sets: `_ga` and `_ga_<container id>`. */
const isAnalyticsCookie = (name: string) => name === '_ga' || name.startsWith('_ga_');

/**
 * Stops Google Analytics for the rest of this page view and removes its cookies. Used when a
 * visitor changes their mind; the next page view then does not start it at all.
 */
export function stopAnalytics(measurementId: string, env: AnalyticsEnv = defaultEnv()): void {
  const { win, doc } = env;
  win[`ga-disable-${measurementId}`] = true;

  const expired = 'Thu, 01 Jan 1970 00:00:00 GMT';
  const host = win.location.hostname;
  // The cookie may sit on this host or, if an older setup shared it, on the parent domain.
  const parts = host.split('.');
  const domains = [host, ...(parts.length > 2 ? [parts.slice(-2).join('.')] : [])];
  for (const entry of doc.cookie.split(';')) {
    const name = entry.split('=')[0]?.trim() ?? '';
    if (!isAnalyticsCookie(name)) continue;
    doc.cookie = `${name}=; expires=${expired}; path=/`;
    for (const domain of domains) {
      doc.cookie = `${name}=; expires=${expired}; path=/; domain=${domain}`;
      doc.cookie = `${name}=; expires=${expired}; path=/; domain=.${domain}`;
    }
  }
}
