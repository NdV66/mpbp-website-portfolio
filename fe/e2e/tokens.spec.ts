import { expect, test } from '@playwright/test';

test('design tokens are available as CSS custom properties and applied', async ({ page }) => {
  await page.goto('/');

  const token = (name: string) =>
    page.evaluate(
      (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
      name,
    );

  expect(await token('--color-primary')).toBe('#1f2a3a');
  expect(await token('--color-accent')).toBe('#b5543a');
  expect(await token('--space-4')).toBe('1rem');

  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 240, 232)');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(31, 42, 58)');
});

test('display heading scales fluidly between mobile and desktop', async ({ page }) => {
  const fontSize = async (width: number) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    return page
      .getByRole('heading', { level: 1 })
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  };

  expect(await fontSize(375)).toBeCloseTo(37, 0);
  expect(await fontSize(1440)).toBeCloseTo(60, 0);
  const tablet = await fontSize(768);
  expect(tablet).toBeGreaterThan(37);
  expect(tablet).toBeLessThan(60);
});
