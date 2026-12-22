import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * These tests need a build with analytics on:
 *   PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 pnpm e2e analytics
 * Without the variable the site has no banner at all, which `analytics-off.spec.ts` checks.
 */
const ID = process.env['PUBLIC_GA_MEASUREMENT_ID'];
test.skip(!ID, 'needs PUBLIC_GA_MEASUREMENT_ID at build time');

const banner = (page: Page) => page.getByRole('region', { name: 'Cookie choices' });

/** Answers the Google tag requests with an empty script, and lists every request to Google. */
async function watchGoogle(page: Page) {
  const requests: string[] = [];
  await page.route(/google(tagmanager|-analytics)?\.com/, async (route) => {
    requests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
  });
  return requests;
}

const gaCookies = async (page: Page) =>
  (await page.context().cookies()).filter((cookie) => cookie.name.startsWith('_ga'));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('asks before anything is sent to Google, and sends nothing while it waits', async ({
  page,
}) => {
  const requests = await watchGoogle(page);
  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
  expect(await gaCookies(page)).toEqual([]);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
});

test('puts accepting and rejecting side by side as equal buttons', async ({ page }) => {
  await expect(banner(page)).toBeVisible();
  const accept = await banner(page)
    .getByRole('button', { name: 'Accept analytics cookies' })
    .boundingBox();
  const reject = await banner(page)
    .getByRole('button', { name: 'Reject analytics cookies' })
    .boundingBox();
  if (!accept || !reject) throw new Error('buttons not found');
  expect(Math.abs(accept.height - reject.height)).toBeLessThan(1);
  expect(Math.abs(accept.width - reject.width)).toBeLessThan(2);
});

test('keeps the button labels short enough for one line on wide screens', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  const accept = await banner(page)
    .getByRole('button', { name: 'Accept analytics cookies' })
    .boundingBox();
  expect(accept?.height).toBeLessThan(64);
});

test('loads the Google tag only after a yes, and does not ask again', async ({ page }) => {
  const requests = await watchGoogle(page);
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Accept analytics cookies' }).click();
  await expect(banner(page)).toBeHidden();
  await expect
    .poll(() => requests.some((url) => url.includes(`googletagmanager.com/gtag/js?id=${ID ?? ''}`)))
    .toBe(true);

  await page.reload();
  await expect(banner(page)).toBeHidden();
  await expect
    .poll(() => requests.filter((url) => url.includes('gtag/js')).length)
    .toBeGreaterThan(1);
});

test('never contacts Google after a no, also on later pages', async ({ page }) => {
  const requests = await watchGoogle(page);
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Reject analytics cookies' }).click();
  await expect(banner(page)).toBeHidden();
  await page.goto('/terms/');
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(banner(page)).toBeHidden();
  expect(requests).toEqual([]);
  expect(await gaCookies(page)).toEqual([]);
});

test('lets the visitor change their mind on the cookie policy page', async ({ page }) => {
  const requests = await watchGoogle(page);
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Reject analytics cookies' }).click();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Cookie settings' }).click();
  await expect(page).toHaveURL(/\/cookie-policy\/?#settings$/);
  const settings = page.getByRole('group', { name: 'Analytics cookies' });
  await expect(settings.getByRole('status')).toHaveText('Analytics cookies are off.');

  await settings.getByRole('button', { name: 'Accept analytics cookies' }).click();
  await expect(settings.getByRole('status')).toHaveText('Analytics cookies are on.');
  await expect.poll(() => requests.some((url) => url.includes('gtag/js'))).toBe(true);

  await settings.getByRole('button', { name: 'Reject analytics cookies' }).click();
  await expect(settings.getByRole('status')).toHaveText('Analytics cookies are off.');
  expect(await gaCookies(page)).toEqual([]);
});

test('asks again on the cookie policy page too, and never traps the page', async ({ page }) => {
  await page.goto('/cookie-policy/');
  await expect(banner(page)).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Cookie policy' })).toBeVisible();
  await page.getByRole('link', { name: 'Cookie policy' }).first().focus();
});

test('does not cover the quick-contact bar for good on phones', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Reject analytics cookies' }).click();
  await expect(page.getByRole('complementary', { name: 'Quick contact' })).toBeInViewport();
});

test('keeps the content security policy intact, with only the Google tag allowed', async ({
  page,
}) => {
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      (window as unknown as { reportViolation: (t: string) => void }).reportViolation(
        `${event.violatedDirective} ${event.blockedURI}`,
      );
    });
  });
  await watchGoogle(page);
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Accept analytics cookies' }).click();
  await page.waitForLoadState('networkidle');
  expect(violations).toEqual([]);
  const policy = await page
    .locator('meta[http-equiv="content-security-policy"]')
    .getAttribute('content');
  expect(policy).toContain('https://www.googletagmanager.com');
  expect(policy).not.toContain('doubleclick');
});

test('has no accessibility violations with the banner showing', async ({ page }) => {
  await expect(banner(page)).toBeVisible();
  const results = await new AxeBuilder({ page }).exclude('[data-logotype]').analyze();
  expect(results.violations).toEqual([]);
});

test('has no accessibility violations on the cookie policy page with the controls', async ({
  page,
}) => {
  await page.goto('/cookie-policy/');
  await expect(page.getByRole('group', { name: 'Analytics cookies' })).toBeVisible();
  const results = await new AxeBuilder({ page }).exclude('[data-logotype]').analyze();
  expect(results.violations).toEqual([]);
});

test('has no horizontal overflow with the banner showing, from 320px to 1440px', async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(banner(page)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }
});
