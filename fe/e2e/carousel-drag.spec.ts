import { expect, test, type Locator, type Page } from '@playwright/test';

const services = (page: Page) =>
  page.getByRole('region', { name: 'Other services, scrolling list' });

const scrollLeft = (row: Locator) => row.evaluate((el) => el.scrollLeft);

/** Offsets of the cards (their left edge relative to the first card), the places a row can rest. */
const cardOffsets = (row: Locator) =>
  row.evaluate((el) => {
    const items = Array.from(el.querySelectorAll('li'));
    const origin = items[0]?.offsetLeft ?? 0;
    return items.map((item) => item.offsetLeft - origin);
  });

/** The rows are islands that load when scrolled into view: wait until they respond. */
async function ready(page: Page, row: Locator, component: 'OtherServices') {
  await row.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    (name) => !document.querySelector(`astro-island[component-url*="${name}"][ssr]`),
    component,
  );
}

/** A real mouse drag: press, move in steps, release. */
async function drag(page: Page, row: Locator, from: number, to: number) {
  const box = await row.boundingBox();
  if (!box) throw new Error('row not found');
  const y = box.y + 120;
  await page.mouse.move(box.x + from, y);
  await page.mouse.down();
  const steps = 12;
  for (let step = 1; step <= steps; step++) {
    await page.mouse.move(box.x + from + ((to - from) * step) / steps, y);
  }
  await page.mouse.up();
}

test.describe('dragging the rows with a mouse', () => {
  for (const width of [768, 1072, 1279]) {
    test(`moves "Other services" at ${String(width)}px and settles on a card`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1004 });
      await page.goto('/');
      const row = services(page);
      await ready(page, row, 'OtherServices');
      expect(await scrollLeft(row)).toBe(0);

      await drag(page, row, width * 0.7, width * 0.2);
      // Snapping settles the row on the nearest card (or on the end of the row).
      await expect
        .poll(async () => {
          const left = await scrollLeft(row);
          const offsets = await cardOffsets(row);
          const maxScroll = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
          const rests = [...offsets, maxScroll];
          return left > 100 && rests.some((rest) => Math.abs(rest - left) < 2);
        })
        .toBe(true);
    });
  }

  test('moves "Other services" back the other way as well', async ({ page }) => {
    await page.setViewportSize({ width: 1072, height: 1004 });
    await page.goto('/');
    const row = services(page);
    await ready(page, row, 'OtherServices');
    await drag(page, row, 800, 200);
    await expect.poll(() => scrollLeft(row)).toBeGreaterThan(100);
    const forward = await scrollLeft(row);
    await drag(page, row, 200, 800);
    await expect.poll(() => scrollLeft(row)).toBeLessThan(forward);
  });

  test('moves the position dot of "Other services" after a drag', async ({ page }) => {
    await page.setViewportSize({ width: 1072, height: 1004 });
    await page.goto('/');
    const row = services(page);
    await ready(page, row, 'OtherServices');
    await page.waitForFunction(
      () => !document.querySelector('astro-island[component-url*="OtherServices"][ssr]'),
    );
    const dots = page.locator('[aria-hidden="true"][class*="dots"] > span').first();
    await expect(dots).toHaveCSS('width', '20px');
    await drag(page, row, 800, 200);
    await expect(dots).toHaveCSS('width', '6px');
  });

  test('does nothing where the cards are a grid and nothing scrolls (1440px)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const row = services(page);
    await ready(page, row, 'OtherServices');
    await drag(page, row, 900, 300);
    expect(await scrollLeft(row)).toBe(0);
    await expect(row).not.toHaveCSS('cursor', 'grab');
  });

  test('shows a grab cursor on a mouse device, and a grabbing one while dragging', async ({
    page,
  }, testInfo) => {
    test.skip(Boolean(testInfo.project.use.hasTouch), 'A touch device has no mouse cursor.');
    await page.setViewportSize({ width: 1072, height: 1004 });
    await page.goto('/');
    const row = services(page);
    await ready(page, row, 'OtherServices');
    await expect(row).toHaveCSS('cursor', 'grab');

    const box = await row.boundingBox();
    if (!box) throw new Error('row not found');
    await page.mouse.move(box.x + 700, box.y + 120);
    await page.mouse.down();
    await page.mouse.move(box.x + 500, box.y + 120);
    await page.mouse.move(box.x + 300, box.y + 120);
    await expect(row).toHaveCSS('cursor', 'grabbing');
    await expect(row).toHaveCSS('scroll-snap-type', 'none');
    await page.mouse.up();
    await expect(row).toHaveCSS('scroll-snap-type', 'x mandatory');
  });

  test('keeps the keyboard route: a focused row scrolls with the arrow keys at 1072px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1072, height: 1004 });
    await page.goto('/');
    const row = services(page);
    await ready(page, row, 'OtherServices');
    await row.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => scrollLeft(row)).toBeGreaterThan(0);
  });
});
