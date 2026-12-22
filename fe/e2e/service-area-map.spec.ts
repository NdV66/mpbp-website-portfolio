import { expect, test, type Page } from '@playwright/test';

const map = (page: Page) =>
  page.getByRole('img', {
    name: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
  });

test('the service-area map makes no third-party request and draws all four counties', async ({
  page,
}) => {
  const foreign: string[] = [];
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') foreign.push(request.url());
  });
  await page.goto('/');
  const areas = map(page).first();
  await areas.scrollIntoViewIfNeeded();
  await expect(areas.locator('svg path')).toHaveCount(6);
  await expect(areas.getByText('Oxfordshire')).toBeVisible();
  await expect(areas.getByText('Berkshire')).toBeVisible();
  await expect(areas.getByText('Hampshire')).toBeVisible();
  await expect(areas.getByText('Buckinghamshire')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(foreign).toEqual([]);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`the map fits its panel without overflow at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const areas = map(page).first();
    await areas.scrollIntoViewIfNeeded();
    const panel = await areas.boundingBox();
    const drawing = await areas.locator('svg').boundingBox();
    if (!panel || !drawing) throw new Error('map not found');
    expect(drawing.x).toBeGreaterThanOrEqual(panel.x);
    expect(drawing.x + drawing.width).toBeLessThanOrEqual(panel.x + panel.width + 0.5);
    expect(drawing.y + drawing.height).toBeLessThanOrEqual(panel.y + panel.height + 0.5);
  });
}

test('the visit section sends visitors to the showroom only', async ({ page }) => {
  await page.goto('/');
  const links = page
    .getByRole('region', { name: 'Come and see your joinery being made' })
    .getByRole('link', { name: /directions/ });
  await expect(links).toHaveCount(1);
  await expect(links).toHaveText(/to the showroom/);
  await expect(links).toHaveAttribute(
    'href',
    /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=Hennerton/,
  );
});
