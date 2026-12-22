import { expect, test, type Page } from '@playwright/test';

const WIDTHS = [320, 375, 768, 1024, 1279, 1280, 1440, 1920, 2560];

async function hasHorizontalScroll(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

for (const path of ['/', '/privacy-policy']) {
  test.describe(`no horizontal scrolling on ${path}`, () => {
    for (const width of WIDTHS) {
      test(`at ${String(width)} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        expect(await hasHorizontalScroll(page)).toBe(false);
      });
    }
  });
}

test.describe('phone on its side', () => {
  for (const size of [
    { width: 667, height: 375 },
    { width: 844, height: 390 },
  ]) {
    test(`hides the quick-contact bar at ${String(size.width)}x${String(size.height)}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await expect(page.getByRole('complementary', { name: 'Quick contact' })).toBeHidden();
      expect(await hasHorizontalScroll(page)).toBe(false);
    });
  }
});

test.describe('tablet layout', () => {
  test('shows the footer columns two by two at 768 px and in one row at 1024 px', async ({
    page,
  }) => {
    const tops = async () =>
      page
        .getByRole('contentinfo')
        .locator('h2, h3')
        .evaluateAll((headings) =>
          headings.map((heading) => Math.round(heading.getBoundingClientRect().top)),
        );

    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto('/');
    const stacked = new Set(await tops());
    expect(stacked.size).toBe(2);

    await page.setViewportSize({ width: 1024, height: 900 });
    const row = new Set(await tops());
    expect(row.size).toBe(1);
  });

  test('puts the two Windows & Doors cards side by side from 768 px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto('/');
    const cards = page.locator('#windows-doors article');
    await expect(cards).toHaveCount(2);
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    if (!first || !second) throw new Error('cards not found');
    expect(Math.abs(first.y - second.y)).toBeLessThan(2);
    expect(second.x).toBeGreaterThan(first.x + first.width - 1);
  });

  test('keeps the hero photo narrower than the page on a portrait tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    const photo = await page
      .locator('#main section')
      .first()
      .locator('[style*="aspect-ratio"]')
      .first()
      .boundingBox();
    if (!photo) throw new Error('hero photo not found');
    expect(photo.width).toBeLessThanOrEqual(512 + 1);
  });
});
