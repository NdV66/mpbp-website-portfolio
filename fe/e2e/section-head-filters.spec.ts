import { expect, test, type Page } from '@playwright/test';

const group = (page: Page) => page.getByRole('group', { name: 'Filter projects by type' });
// The projects island hydrates when it scrolls into view (client:visible).
const hydrated = async (page: Page) => {
  await group(page).scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('astro-island[component-url*="Projects"][ssr]'),
  );
};
const chip = (page: Page, name: string) => group(page).getByRole('button', { name });

test.describe('section head', () => {
  test('exposes each section by its heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Bespoke Windows & Doors' })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'A Selection of Our Recent Work' }),
    ).toBeVisible();
  });

  test('uses the designed type: 40px heading on desktop, 28px on mobile', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'Bespoke Windows & Doors', exact: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(heading).toHaveCSS('font-size', '40px');
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await expect(heading).toHaveCSS('font-size', '28px');
  });

  test('eyebrow is uppercase, in the accessible brick shade', async ({ page }) => {
    await page.goto('/');
    const eyebrow = page.getByText('Our speciality', { exact: true });
    await expect(eyebrow).toHaveCSS('text-transform', 'uppercase');
    await expect(eyebrow).toHaveCSS('color', 'rgb(152, 74, 55)');
  });

  test('puts the lead under the title, on wide and narrow screens', async ({ page }) => {
    const measure = async (width: number) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const title = await page
        .getByRole('heading', { name: 'Bespoke Windows & Doors', exact: true })
        .boundingBox();
      // Phones show the shorter copy of the lead.
      const leadText =
        width < 768 ? /^Made to measure for new builds/ : /^Made to measure for your home/;
      const lead = await page.getByText(leadText).boundingBox();
      if (!title || !lead) throw new Error('section head not found');
      return { title, lead };
    };

    for (const width of [1440, 375]) {
      const { title, lead } = await measure(width);
      expect(lead.y).toBeGreaterThan(title.y + title.height);
      expect(lead.x).toBeCloseTo(title.x, 0);
    }
  });

  test('has no horizontal overflow at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});

test.describe('filter chips', () => {
  test('start with "All" selected, in the designed colors', async ({ page }) => {
    await page.goto('/');
    const all = chip(page, 'All');
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveCSS('background-color', 'rgb(31, 42, 58)');
    await expect(all).toHaveCSS('color', 'rgb(244, 240, 232)');
    await expect(chip(page, 'Doors')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  });

  test('change the selection on click (hydrated island)', async ({ page }) => {
    await page.goto('/');
    await hydrated(page);
    await chip(page, 'Windows').click();
    await expect(chip(page, 'Windows')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'false');
  });

  test('work from the keyboard', async ({ page }) => {
    await page.goto('/');
    await hydrated(page);
    await chip(page, 'Doors').focus();
    await page.keyboard.press('Enter');
    await expect(chip(page, 'Doors')).toHaveAttribute('aria-pressed', 'true');
  });

  test('scroll sideways instead of overflowing the page on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const metrics = await group(page).evaluate((el) => ({
      scrollable: el.scrollWidth > el.clientWidth,
      overflowX: getComputedStyle(el).overflowX,
    }));
    expect(metrics.overflowX).toBe('auto');
    expect(metrics.scrollable).toBe(true);
  });
});
