import { expect, test, type Page } from '@playwright/test';

const trust = (page: Page) => page.getByRole('list').filter({ hasText: 'Fully insured' }).first();
const trustItems = (page: Page) => trust(page).getByRole('listitem');
const windowsDoors = (page: Page) => page.getByRole('region', { name: 'Bespoke Windows & Doors' });
const card = (page: Page, name: string) =>
  windowsDoors(page).getByRole('article').filter({ hasText: name });

test.describe('trust bar', () => {
  test('lists the five reassurance points on a stone band', async ({ page }) => {
    await page.goto('/');
    await expect(trustItems(page)).toHaveCount(5);
    const band = trust(page).locator('xpath=ancestor::section[1]');
    await expect(band).toHaveCSS('background-color', 'rgb(232, 225, 213)');
  });

  test('spreads the points across one row on desktop (1440)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const boxes = await trustItems(page).evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width } = item.getBoundingClientRect();
        return { x, y, width };
      }),
    );
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(1);
    const first = boxes[0];
    const last = boxes[boxes.length - 1];
    if (!first || !last) throw new Error('items not found');
    expect(first.x).toBeCloseTo(120, 0);
    expect(last.x + last.width).toBeCloseTo(1320, 0);
  });

  test('stacks the points 50px apart on a phone (375)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const ys = await trustItems(page).evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().y),
    );
    for (let index = 1; index < ys.length; index++) {
      expect((ys[index] ?? 0) - (ys[index - 1] ?? 0)).toBeCloseTo(50, 0);
    }
  });

  test('uses the designed text and badge', async ({ page }) => {
    await page.goto('/');
    const text = trust(page).getByText('Fully insured');
    await expect(text).toHaveCSS('font-size', '15px');
    await expect(text).toHaveCSS('font-weight', '600');
  });
});

test.describe('windows and doors on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has a paper background and the designed heading', async ({ page }) => {
    await expect(windowsDoors(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const heading = windowsDoors(page).getByRole('heading', { level: 2 });
    await expect(heading).toHaveText('Bespoke Windows & Doors');
    await expect(heading).toHaveCSS('font-size', '40px');
  });

  test('puts the two cards side by side, 32px apart', async ({ page }) => {
    const windows = await card(page, 'Timber Windows').boundingBox();
    const doors = await card(page, 'Timber Doors').boundingBox();
    if (!windows || !doors) throw new Error('cards not found');
    expect(windows.width).toBeCloseTo(584, 0);
    expect(doors.width).toBeCloseTo(584, 0);
    expect(doors.x - (windows.x + windows.width)).toBeCloseTo(32, 0);
    expect(doors.y).toBeCloseTo(windows.y, 0);
  });

  test('styles each card like the design', async ({ page }) => {
    const windows = card(page, 'Timber Windows');
    await expect(windows).toHaveCSS('background-color', 'rgb(244, 240, 232)');
    await expect(windows).toHaveCSS('border-top-left-radius', '16px');
    await expect(windows.getByRole('heading', { level: 3 })).toHaveCSS('font-size', '23px');
    await expect(windows.getByRole('heading', { level: 3 })).toHaveCSS('color', 'rgb(31, 42, 58)');
    const photo = await windows
      .getByRole('img', { name: 'White leaded casement windows on the corner of a brick house' })
      .locator('xpath=..')
      .boundingBox();
    expect(photo?.height).toBeCloseTo(400, 0);
  });

  test('shows the long intro', async ({ page }) => {
    await expect(page.getByText(/^Made to measure for your home/)).toBeVisible();
    await expect(page.getByText(/^Made to measure for new builds/)).toBeHidden();
  });

  test('lists three features per card with check marks', async ({ page }) => {
    for (const name of ['Timber Windows', 'Timber Doors']) {
      const items = card(page, name).getByRole('listitem');
      await expect(items).toHaveCount(3);
      await expect(items.first().locator('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('links to the projects', async ({ page }) => {
    await expect(card(page, 'Timber Windows').getByRole('link')).toHaveAttribute(
      'href',
      '#projects',
    );
    await expect(
      card(page, 'Timber Doors').getByRole('link', { name: 'See door projects' }),
    ).toBeVisible();
  });

  test('is reached from the header navigation', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Windows & Doors' })
      .click();
    await expect(page).toHaveURL(/#windows-doors$/);
    await expect(windowsDoors(page)).toBeInViewport();
  });
});

test.describe('windows and doors on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks the cards in one 335px column, 32px apart', async ({ page }) => {
    const windows = await card(page, 'Timber Windows').boundingBox();
    const doors = await card(page, 'Timber Doors').boundingBox();
    if (!windows || !doors) throw new Error('cards not found');
    expect(windows.width).toBeCloseTo(335, 0);
    expect(windows.x).toBeCloseTo(20, 0);
    expect(doors.y - (windows.y + windows.height)).toBeCloseTo(32, 0);
  });

  test('pads the card body 24px, 28px at the bottom, with 10px between tick and text', async ({
    page,
  }) => {
    // Figma 26:243 and 26:247.
    const body = card(page, 'Timber Windows')
      .locator('div')
      .filter({ hasText: 'Timber Windows' })
      .last();
    await expect(body).toHaveCSS('padding', '24px 24px 28px');
    await expect(card(page, 'Timber Windows').getByRole('listitem').first()).toHaveCSS(
      'column-gap',
      '10px',
    );
  });

  test('uses 24px card padding and the smaller list type', async ({ page }) => {
    const windows = card(page, 'Timber Windows');
    const title = await windows.getByRole('heading', { level: 3 }).boundingBox();
    const box = await windows.boundingBox();
    if (!title || !box) throw new Error('card not found');
    expect(title.x - box.x).toBeCloseTo(24, 0);
    await expect(windows.getByRole('listitem').first()).toHaveCSS('font-size', '14px');
  });

  test('uses a 220px photo and the short intro', async ({ page }) => {
    const photo = await card(page, 'Timber Windows')
      .getByRole('img', { name: 'White leaded casement windows on the corner of a brick house' })
      .locator('xpath=..')
      .boundingBox();
    expect(photo?.height).toBeCloseTo(220, 0);
    await expect(page.getByText(/^Made to measure for new builds/)).toBeVisible();
    await expect(page.getByText(/^Made to measure for your home/)).toBeHidden();
  });

  test('uses the designed mobile heading', async ({ page }) => {
    await expect(windowsDoors(page).getByRole('heading', { level: 2 })).toHaveCSS(
      'font-size',
      '28px',
    );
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
