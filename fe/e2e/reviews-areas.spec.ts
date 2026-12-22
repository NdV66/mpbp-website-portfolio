import { expect, test, type Page } from '@playwright/test';

const reviews = (page: Page) =>
  page.getByRole('region', { name: 'What Our Customers Say', exact: true });
const googleLink = (page: Page) =>
  reviews(page).getByRole('link', { name: 'Read our reviews on Google' });
const areas = (page: Page) =>
  page.getByRole('region', { name: 'Serving Berkshire, Oxfordshire, Hampshire & Buckinghamshire' });
const map = (page: Page) =>
  areas(page).getByRole('img', {
    name: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
  });

const heightWithin = async (locator: ReturnType<Page['locator']>, expected: number, by = 3) => {
  const box = await locator.boundingBox();
  expect(Math.abs((box?.height ?? 0) - expected)).toBeLessThan(by);
};

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`shows the Google rating and one link to the reviews at ${String(width)}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(reviews(page)).toHaveCSS('background-color', 'rgb(232, 225, 213)');
    await expect(reviews(page).getByText('5.0 out of 5 on Google')).toBeVisible();
    await expect(reviews(page).getByText('Based on 13 reviews, November 2026')).toBeVisible();
    await expect(googleLink(page)).toHaveAttribute('target', '_blank');
    await expect(googleLink(page)).toHaveAttribute(
      'href',
      'https://maps.app.goo.gl/FhThivmM1fpHmqZTA',
    );
  });
}

test('puts the photo beside the rating on desktop and below it on a phone', async ({ page }) => {
  const photo = reviews(page).getByRole('img', { name: /glazed doors and leaded windows/ });
  for (const [width, beside] of [
    [1440, true],
    [375, false],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await photo.scrollIntoViewIfNeeded();
    const image = await photo.boundingBox();
    const link = await googleLink(page).boundingBox();
    if (!image || !link) throw new Error('photo or link not found');
    if (beside) expect(image.x).toBeGreaterThan(link.x + link.width);
    else expect(image.y).toBeGreaterThan(link.y + link.height);
  }
});

test.describe('areas on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has a paper background and the designed type', async ({ page }) => {
    await expect(areas(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(areas(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '40px');
    await expect(areas(page).getByText(/From our base near Henley/)).toHaveCSS('font-size', '19px');
  });

  test('puts the copy beside a 580x480 map, 96px apart', async ({ page }) => {
    const box = await map(page).boundingBox();
    const title = await areas(page).getByRole('heading', { level: 2 }).boundingBox();
    if (!box || !title) throw new Error('map or heading not found');
    expect(box.width).toBeCloseTo(580, 0);
    expect(box.height).toBeCloseTo(480, 0);
    expect(box.x + box.width).toBeCloseTo(1320, 0);
    expect(box.x - (title.x + title.width)).toBeGreaterThanOrEqual(96 - 1);
    await expect(map(page)).toHaveCSS('background-color', 'rgb(232, 225, 213)');
  });

  test('wraps the four county chips in rows, 12px apart', async ({ page }) => {
    const list = areas(page).getByRole('list', { name: 'Counties we cover' });
    const items = list.getByRole('listitem');
    await expect(items).toHaveCount(4);
    const [a, b] = await items.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    if (!a || !b) throw new Error('counties not found');
    expect(b.y).toBeCloseTo(a.y, 0);
    expect(b.x - (a.x + a.width)).toBeCloseTo(12, 0);
    expect(a.height).toBeCloseTo(34, 0);
  });

  test('is 704px tall, like the design', async ({ page }) => {
    await heightWithin(areas(page), 704);
  });
});

test.describe('areas on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks copy, chips and a 335x360 map, with the short caption', async ({ page }) => {
    const box = await map(page).boundingBox();
    if (!box) throw new Error('map not found');
    expect(box.width).toBeCloseTo(335, 0);
    expect(box.height).toBeCloseTo(360, 0);
  });

  test('puts two chips in a row, 10px apart, with 14px side padding', async ({ page }) => {
    const items = areas(page)
      .getByRole('list', { name: 'Counties we cover' })
      .getByRole('listitem');
    const [a, b] = await items.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    if (!a || !b) throw new Error('counties not found');
    expect(b.x - (a.x + a.width)).toBeCloseTo(10, 0);
    expect(b.y).toBeCloseTo(a.y, 0);
    await expect(items.first().locator('span').first()).toHaveCSS('padding-left', '14px');
  });

  test('uses the mobile heading and lead sizes', async ({ page }) => {
    await expect(areas(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '28px');
    await expect(areas(page).getByText(/From our base near Henley/)).toHaveCSS('font-size', '16px');
  });

  test('shows every county chip inside the page', async ({ page }) => {
    const items = areas(page)
      .getByRole('list', { name: 'Counties we cover' })
      .getByRole('listitem');
    const clipped = await items.evaluateAll((nodes) =>
      nodes.filter((node) => {
        const chip = node.firstElementChild;
        return !chip || chip.scrollWidth > chip.clientWidth;
      }),
    );
    expect(clipped).toHaveLength(0);
  });
});

test.describe('county chips', () => {
  for (const width of [320, 360, 375, 430, 768, 920, 1024, 1180, 1440]) {
    test(`sit two by two at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const boxes = await areas(page)
        .getByRole('list', { name: 'Counties we cover' })
        .getByRole('listitem')
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const chip = node.firstElementChild;
            const { x, y } = node.getBoundingClientRect();
            return {
              x: Math.round(x),
              y: Math.round(y),
              clipped: !chip || chip.scrollWidth > chip.clientWidth,
            };
          }),
        );
      const [a, b, c, d] = boxes;
      if (!a || !b || !c || !d) throw new Error('counties not found');
      expect([b.y, d.y]).toEqual([a.y, c.y]);
      expect([c.x, d.x]).toEqual([a.x, b.x]);
      expect(c.y).toBeGreaterThan(a.y);
      expect(boxes.filter((box) => box.clipped)).toEqual([]);
    });
  }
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
