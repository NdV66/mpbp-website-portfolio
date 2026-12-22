import { expect, test } from '@playwright/test';

test('page copy comes from the English dictionary', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('MPBP Bespoke Joinery | Handmade timber windows and doors');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /Handmade timber windows and doors/,
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Bespoke Timber Windows & Doors, Made to Last',
  );
});

test('unknown locale prefixes are not served', async ({ page }) => {
  const response = await page.goto('/pl/');
  expect(response?.status()).toBe(404);
});
