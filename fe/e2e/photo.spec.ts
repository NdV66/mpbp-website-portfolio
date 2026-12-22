import { expect, test, type Page } from '@playwright/test';

const HERO = 'Blue-grey panelled front door under a fanlight and lantern';
const heroFrame = (page: Page) => page.getByRole('img', { name: HERO }).locator('xpath=..');

/** Scrolls every picture into view so that the lazy ones are requested, then waits for them. */
async function loadAll(page: Page) {
  const images = page.locator('img');
  for (let i = 0; i < (await images.count()); i++) {
    await images.nth(i).evaluate((img: HTMLImageElement) => {
      img.loading = 'eager';
    });
  }
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
}

test.describe('photos', () => {
  test('every picture loads from our own origin and is described', async ({ page }) => {
    const origins = new Set<string>();
    page.on('request', (request) => {
      if (request.resourceType() === 'image') origins.add(new URL(request.url()).origin);
    });
    await page.goto('/');
    await loadAll(page);

    const pictures = await page.locator('img').evaluateAll((nodes) =>
      nodes.map((node) => {
        const img = node as HTMLImageElement;
        return { alt: img.alt, width: img.naturalWidth, srcset: img.srcset };
      }),
    );
    expect(pictures.length).toBeGreaterThanOrEqual(15);
    for (const picture of pictures) {
      expect(picture.alt, picture.srcset).not.toBe('');
      expect(picture.width, picture.alt).toBeGreaterThan(0);
      expect(picture.srcset, picture.alt).toContain('.webp');
    }
    expect([...origins]).toEqual([new URL(page.url()).origin]);
  });

  test('only the hero picture is loaded eagerly', async ({ page }) => {
    await page.goto('/');
    const eager = page.locator('img[loading="eager"]');
    await expect(eager).toHaveCount(1);
    await expect(eager).toHaveAttribute('alt', HERO);
    await expect(eager).toHaveAttribute('fetchpriority', 'high');
  });

  test('keeps the designed hero ratio at every width', async ({ page }) => {
    // Figma: 335x360 on the mobile frame, 600x640 (15:16) on the desktop frame, switch at 1024px.
    for (const [width, ratio] of [
      [320, 335 / 360],
      [768, 335 / 360],
      [1024, 15 / 16],
      [1440, 15 / 16],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const box = await heroFrame(page).boundingBox();
      expect((box?.width ?? 0) / (box?.height ?? 1)).toBeCloseTo(ratio, 2);
    }
  });

  test('desktop hero frame is the designed 600px wide with rounded corners', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const box = await heroFrame(page).boundingBox();
    expect(box?.width).toBeCloseTo(600, 0);
    expect(box?.height).toBeCloseTo(640, 0);
    await expect(heroFrame(page)).toHaveCSS('border-top-left-radius', '20px');
  });
});
