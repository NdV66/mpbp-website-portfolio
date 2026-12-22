import { expect, test } from '@playwright/test';

test.describe('before and after', () => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    test(`keeps each pair side by side without overflow at ${String(width)}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const section = page.locator('#before-after');
      await section.scrollIntoViewIfNeeded();
      const figures = section.getByRole('figure');
      await expect(figures).toHaveCount(6);
      const [before, after] = [
        await figures.nth(0).boundingBox(),
        await figures.nth(1).boundingBox(),
      ];
      if (!before || !after) throw new Error('photos not found');
      expect(after.y).toBeCloseTo(before.y, 0);
      expect(after.x).toBeGreaterThan(before.x + before.width);
      expect(after.x + after.width).toBeLessThanOrEqual(width);
    });
  }

  test('opens all photos of a job with the keyboard and returns focus', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#before-after');
    await section.scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island[ssr]').filter({ has: section })).toHaveCount(0);
    const opener = section.getByRole('button', { name: 'See all photos: Leaded bay window' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('1 of 6')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.getByText('2 of 6')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
});
