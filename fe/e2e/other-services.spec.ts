import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) => page.getByRole('region', { name: 'Other services', exact: true });
const track = (page: Page) => page.getByRole('region', { name: 'Other services, scrolling list' });
const cards = (page: Page) => track(page).getByRole('listitem');

test.describe('other services on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has the designed heading, eyebrow and intro', async ({ page }) => {
    const heading = section(page).getByRole('heading', { level: 2 });
    await expect(heading).toHaveText('Other services');
    await expect(heading).toHaveCSS('font-size', '40px');
    await expect(page.getByText('More of what we do')).toBeVisible();
    await expect(page.getByText(/Beyond windows and doors/)).toBeVisible();
  });

  test('lays five equal cards in one row, 24px apart, inside the 1200px column', async ({
    page,
  }) => {
    const boxes = await cards(page).evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width } = item.getBoundingClientRect();
        return { x, y, width };
      }),
    );
    expect(boxes).toHaveLength(5);
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(1);
    const [first, second] = boxes;
    const last = boxes[4];
    if (!first || !second || !last) throw new Error('cards not found');
    expect(first.x).toBeCloseTo(120, 0);
    expect(last.x + last.width).toBeCloseTo(1320, 0);
    expect(second.x - (first.x + first.width)).toBeCloseTo(24, 0);
    expect(first.width).toBeCloseTo(220.8, 0);
  });

  test('uses 240px photos, 18px titles and 14px descriptions', async ({ page }) => {
    const card = cards(page).first();
    const photo = await card
      .getByRole('img', { name: 'Curved timber staircase with black metal spindles' })
      .locator('xpath=..')
      .boundingBox();
    expect(photo?.height).toBeCloseTo(240, 0);
    await expect(card.getByRole('heading', { level: 3 })).toHaveCSS('font-size', '18px');
    await expect(
      card.getByText(
        'Bespoke timber staircases, carefully made to suit your home, with a choice of timber and design.',
      ),
    ).toHaveCSS('font-size', '14px');
  });

  test('keeps the intro 420px wide and the section 765px tall (721px in the design, plus the longer card texts)', async ({
    page,
  }) => {
    const lead = await page.getByText(/Beyond windows and doors/).boundingBox();
    expect(lead?.width).toBeCloseTo(420, 0);
    const box = await section(page).boundingBox();
    expect(box?.height).toBeCloseTo(765, 0);
  });

  test('does not scroll sideways and shows no position dots', async ({ page }) => {
    const metrics = await track(page).evaluate((el) => ({
      scrollable: el.scrollWidth > el.clientWidth,
    }));
    expect(metrics.scrollable).toBe(false);
    const dots = section(page).locator('[aria-hidden="true"][class*="dots"]');
    await expect(dots).toBeHidden();
  });

  test('is reached from the header navigation', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Other services' })
      .click();
    await expect(page).toHaveURL(/#services$/);
    await expect(section(page)).toBeInViewport();
  });
});

test.describe('other services on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('leaves out the intro, like the design', async ({ page }) => {
    await expect(page.getByText(/Beyond windows and doors/)).toBeHidden();
    await expect(section(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '28px');
  });

  test('scrolls sideways through 240px cards, 14px apart, starting at the 20px gutter', async ({
    page,
  }) => {
    const metrics = await track(page).evaluate((el) => ({
      scrollable: el.scrollWidth > el.clientWidth,
      overflowX: getComputedStyle(el).overflowX,
    }));
    expect(metrics).toEqual({ scrollable: true, overflowX: 'auto' });
    const first = await cards(page).nth(0).boundingBox();
    const second = await cards(page).nth(1).boundingBox();
    if (!first || !second) throw new Error('cards not found');
    expect(first.x).toBeCloseTo(20, 0);
    expect(first.width).toBeCloseTo(240, 0);
    expect(second.x - (first.x + first.width)).toBeCloseTo(14, 0);
  });

  test('puts the cards 28px below the heading', async ({ page }) => {
    const heading = await section(page).getByRole('heading', { level: 2 }).boundingBox();
    const first = await cards(page).first().boundingBox();
    if (!heading || !first) throw new Error('heading or cards not found');
    expect(first.y - (heading.y + heading.height)).toBeCloseTo(28, 0);
  });

  test('does not make the page itself scroll sideways', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('snaps to cards and moves the active dot while scrolling', async ({ page }) => {
    // The island hydrates when it scrolls into view (client:visible).
    await section(page).scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => !document.querySelector('astro-island[component-url*="OtherServices"][ssr]'),
    );
    await expect(track(page)).toHaveCSS('scroll-snap-type', 'x mandatory');
    const dots = section(page).locator('[aria-hidden="true"][class*="dots"] > span');
    await expect(dots).toHaveCount(5);
    await expect(dots.nth(0)).toHaveCSS('width', '20px');
    await expect(dots.nth(1)).toHaveCSS('width', '6px');

    await track(page).evaluate((el) => {
      el.scrollTo({ left: 254 * 2, behavior: 'instant' });
    });
    await expect(dots.nth(2)).toHaveCSS('width', '20px');
    await expect(dots.nth(0)).toHaveCSS('width', '6px');
  });

  test('can be scrolled with the keyboard', async ({ page }) => {
    await track(page).focus();
    await expect(track(page)).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => track(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });
});

test.describe('no horizontal overflow', () => {
  for (const width of [320, 375, 768, 1024, 1279, 1280, 1440]) {
    test(`at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
});
