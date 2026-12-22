import { expect, test, type Page } from '@playwright/test';

/** Collects what the browser refuses to load or run under the policy. */
async function watchViolations(page: Page) {
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const report = (window as unknown as { reportViolation: (text: string) => void })
        .reportViolation;
      report(`${event.violatedDirective} ${event.blockedURI} ${event.sample}`);
    });
  });
  return violations;
}

/** Walks the page so that every island, including the lazy ones, comes to life. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    // One frame per step: the observer that wakes a lazy island needs a frame to see it (Safari's
    // engine is slower at this than Chromium).
    await page.evaluate(
      (top) =>
        new Promise<void>((resolve) => {
          window.scrollTo(0, top);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        }),
      y,
    );
  }
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

for (const path of ['/', '/privacy-policy/', '/cookie-policy/', '/terms/', '/no-such-page']) {
  test(`${path} loads and hydrates without breaking its content security policy`, async ({
    page,
  }) => {
    const violations = await watchViolations(page);
    await page.goto(path);
    await scrollThrough(page);
    await page.waitForLoadState('networkidle');

    const policy = await page
      .locator('meta[http-equiv="content-security-policy"]')
      .getAttribute('content');
    expect(policy).toContain("default-src 'self'");
    expect(policy).toMatch(/script-src 'self'( 'sha256-[^']+')+/);
    expect(policy).not.toMatch(/script-src[^;]*unsafe/);
    expect(violations).toEqual([]);
  });
}

test('the policy stops a script that does not belong to the page', async ({ page }) => {
  const violations = await watchViolations(page);
  await page.goto('/');
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
  });
  await expect.poll(() => violations.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => 'injected' in window)).toBe(false);
});
