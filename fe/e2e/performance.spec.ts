import { expect, test } from '@playwright/test';

test.describe('loading', () => {
  test('preloads exactly the fonts the page then uses, from our own origin', async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fonts.push(new URL(request.url()).pathname);
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const preloaded = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

    expect(preloaded).toHaveLength(3);
    // A preload the styles do not match would show up as a second download.
    expect([...fonts].sort()).toEqual([...preloaded].sort());
  });

  test('needs no stylesheet request before the first paint', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
  });
});
