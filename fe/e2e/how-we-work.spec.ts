import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) =>
  page.getByRole('region', { name: 'From first visit to fitting', exact: true });
const steps = (page: Page) => section(page).getByRole('listitem');
const note = (page: Page) =>
  section(page).getByText('Lead times depend on').locator('visible=true');

test.describe('how we work on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has a paper background, the designed heading and the 420px intro', async ({ page }) => {
    await expect(section(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const heading = section(page).getByRole('heading', { level: 2 });
    await expect(heading).toHaveCSS('font-size', '40px');
    const lead = await page.getByText(/Three simple steps/).boundingBox();
    expect(lead?.width).toBeCloseTo(420, 0);
  });

  test('lays three equal, equal-height cards in a row, 24px apart', async ({ page }) => {
    const boxes = await steps(page).evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    expect(boxes).toHaveLength(3);
    const [first, second, third] = boxes;
    if (!first || !second || !third) throw new Error('cards not found');
    expect(first.width).toBeCloseTo(384, 0);
    expect(second.x - (first.x + first.width)).toBeCloseTo(24, 0);
    expect(third.x + third.width).toBeCloseTo(1320, 0);
    expect(new Set(boxes.map((box) => Math.round(box.height))).size).toBe(1);
  });

  test('styles each card like the design', async ({ page }) => {
    const card = steps(page).first().locator('div').first();
    await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(card).toHaveCSS('border-top-left-radius', '12px');
    await expect(card).toHaveCSS('padding-top', '32px');
    await expect(card).toHaveCSS('padding-bottom', '36px');
    await expect(section(page).getByText('01', { exact: true })).toHaveCSS('font-size', '40px');
    await expect(section(page).getByText('01', { exact: true })).toHaveCSS(
      'color',
      'rgb(181, 84, 58)',
    );
  });

  test('shows the long timing note, as a cream pill with a clock, no wider than the container', async ({
    page,
  }) => {
    await expect(page.getByText(/Every project is different, so lead times/)).toBeVisible();
    await expect(page.getByText(/^Lead times depend on/)).toBeHidden();
    const wrapper = note(page).locator('xpath=../..');
    await expect(wrapper).toHaveCSS('background-color', 'rgb(244, 240, 232)');
    await expect(wrapper).toHaveCSS('border-top-left-radius', '8px');
    const box = await wrapper.boundingBox();
    expect(box?.x).toBeCloseTo(120, 0);
    expect(box?.width).toBeLessThanOrEqual(1200);
    await expect(wrapper.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  test('is 840px tall: the design 740px plus the client’s longer copy', async ({ page }) => {
    const box = await section(page).boundingBox();
    expect(Math.abs((box?.height ?? 0) - 840)).toBeLessThan(2);
  });

  test('is reached from the header navigation', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'How we work' })
      .click();
    await expect(page).toHaveURL(/#process$/);
    await expect(section(page)).toBeInViewport();
  });
});

test.describe('how we work on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks full-width cards, 16px apart, with 24px padding and a 28px number', async ({
    page,
  }) => {
    const first = await steps(page).nth(0).boundingBox();
    const second = await steps(page).nth(1).boundingBox();
    if (!first || !second) throw new Error('cards not found');
    expect(first.width).toBeCloseTo(335, 0);
    expect(second.y - (first.y + first.height)).toBeCloseTo(16, 0);
    const card = steps(page).first().locator('div').first();
    await expect(card).toHaveCSS('padding-top', '24px');
    await expect(card).toHaveCSS('padding-bottom', '28px');
    await expect(section(page).getByText('01', { exact: true })).toHaveCSS('font-size', '28px');
  });

  test('uses the 23px step title and is about 1279px tall: the design 1023px plus the client’s longer copy', async ({
    page,
  }) => {
    await expect(section(page).getByRole('heading', { level: 3 }).first()).toHaveCSS(
      'font-size',
      '23px',
    );
    const box = await section(page).boundingBox();
    // One line of slack (26px): the step texts wrap differently with the fonts of Linux and Windows.
    expect(Math.abs((box?.height ?? 0) - 1279)).toBeLessThan(30);
  });

  test('leaves out the intro and shows the short timing note', async ({ page }) => {
    await expect(page.getByText(/Three simple steps/)).toBeHidden();
    await expect(page.getByText(/^Lead times depend on/)).toBeVisible();
    await expect(page.getByText(/Every project is different, so lead times/)).toBeHidden();
  });

  test('stretches the note to the full width with 16px padding', async ({ page }) => {
    const wrapper = note(page).locator('xpath=../..');
    const box = await wrapper.boundingBox();
    expect(box?.width).toBeCloseTo(335, 0);
    await expect(wrapper).toHaveCSS('padding-left', '16px');
  });
});

test.describe('no horizontal overflow', () => {
  for (const width of [320, 375, 768, 1023, 1024, 1279, 1280, 1440]) {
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
