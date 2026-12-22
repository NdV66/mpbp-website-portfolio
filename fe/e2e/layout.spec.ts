import { expect, test } from '@playwright/test';

const WIDTHS = [320, 375, 768, 1024, 1440, 1920] as const;

test.describe('page layout primitives', () => {
  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('container matches the designed gutters on the mobile frame (375)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const box = await page.locator('section > div').first().boundingBox();
    expect(box?.x).toBeCloseTo(20, 0);
    expect(box?.width).toBeCloseTo(335, 0);
  });

  test('container matches the designed 1200px column on the desktop frame (1440)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto('/');
    const box = await page.locator('section > div').first().boundingBox();
    expect(box?.x).toBeCloseTo(120, 0);
    expect(box?.width).toBeCloseTo(1200, 0);
  });

  test('content stays centred on very wide screens', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 800 });
    await page.goto('/');
    const box = await page.locator('section > div').first().boundingBox();
    expect(box?.width).toBeCloseTo(1200, 0);
    expect(box?.x).toBeCloseTo(360, 0);
  });

  test('section padding follows the designed 64px (mobile) and 112px (desktop)', async ({
    page,
  }) => {
    const paddingTop = async (width: number) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      return page
        .getByRole('region', { name: 'Bespoke Windows & Doors' })
        .evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
    };
    expect(await paddingTop(375)).toBeCloseTo(64, 0);
    expect(await paddingTop(1440)).toBeCloseTo(112, 0);
  });
});

test.describe('global styles', () => {
  test('self-hosted fonts load', async ({ page }) => {
    await page.goto('/');
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        heading: document.fonts.check("600 40px 'Libre Baskerville Variable'"),
        body: document.fonts.check("400 16px 'DM Sans Variable'"),
      };
    });
    expect(loaded).toEqual({ heading: true, body: true });
  });

  test('requests no third-party hosts (fonts are self-hosted)', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      if (!request.url().startsWith('http://localhost')) external.push(request.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });

  test('keyboard focus shows a visible ring', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const link = document.createElement('a');
      link.href = '#';
      link.textContent = 'test link';
      document.body.prepend(link);
    });
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement ?? document.body);
      return { width: style.outlineWidth, style: style.outlineStyle };
    });
    expect(outline).toEqual({ width: '2px', style: 'solid' });
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('disables smooth scrolling', async ({ page }) => {
      await page.goto('/');
      const behavior = await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      );
      expect(behavior).toBe('auto');
    });
  });
});
