import { expect, test } from '@playwright/test';

/** The default build has no measurement ID: nothing about analytics may show up. */
test.skip(Boolean(process.env['PUBLIC_GA_MEASUREMENT_ID']), 'this build has analytics on');

test('shows no cookie banner and loads nothing from Google', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://localhost')) external.push(request.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('region', { name: 'Cookie choices' })).toHaveCount(0);
  await expect(page.locator('script[src*="google"]')).toHaveCount(0);
  expect(external).toEqual([]);
});

test('has no cookie controls on the cookie policy page, and says there is nothing to set', async ({
  page,
}) => {
  await page.goto('/cookie-policy/');
  await expect(page.getByRole('group', { name: 'Analytics cookies' })).toHaveCount(0);
  await expect(page.getByText(/there is nothing to set/)).toBeVisible();
  const policy = await page
    .locator('meta[http-equiv="content-security-policy"]')
    .getAttribute('content');
  expect(policy).not.toMatch(/google/i);
});
