import { expect, test, type Locator, type Page } from '@playwright/test';

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const eyebrowWide = (page: Page) => page.getByText('Bespoke joinery · Berks, Oxon, Bucks & Hants');
const eyebrowShort = (page: Page) => page.getByText('Joinery · Thames Valley & Hants');
const fontSize = (locator: Locator) =>
  locator.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
const photo = (page: Page) =>
  page
    .getByRole('img', { name: 'Blue-grey panelled front door under a fanlight and lantern' })
    .locator('xpath=..');

test.describe('hero on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('puts the copy beside a 600x640 photo, 72px apart', async ({ page }) => {
    const copy = await title(page).boundingBox();
    const image = await photo(page).boundingBox();
    if (!copy || !image) throw new Error('hero parts not found');
    expect(image.x).toBeGreaterThan(copy.x + copy.width);
    expect(image.width).toBeCloseTo(600, 0);
    expect(image.height).toBeCloseTo(640, 0);
    expect(image.x + image.width).toBeCloseTo(1320, 0);
    // The copy column is 528px wide (1200 - 72 - 600); the title fills it.
    expect(image.x - (copy.x + 528)).toBeCloseTo(72, 0);
  });

  test('uses the designed type', async ({ page }) => {
    expect(await fontSize(title(page))).toBeCloseTo(60, 0);
    await expect(title(page)).toHaveCSS('color', 'rgb(31, 42, 58)');
    await expect(title(page)).toHaveCSS('font-weight', '600');
    const lead = page.getByText(/30\+ years of craftsmanship.*welcome to come and see/);
    await expect(lead).toHaveCSS('font-size', '19px');
    await expect(lead).toHaveCSS('color', 'rgb(92, 96, 104)');
  });

  test('shows the long eyebrow with its rule, and the long lead', async ({ page }) => {
    await expect(eyebrowWide(page)).toBeVisible();
    await expect(eyebrowShort(page)).toBeHidden();
    await expect(eyebrowWide(page)).toHaveCSS('text-transform', 'uppercase');
    await expect(eyebrowWide(page)).toHaveCSS('color', 'rgb(152, 74, 55)');
    await expect(page.getByText(/welcome to come and see yours/)).toBeVisible();
    await expect(page.getByText(/— come and see yours being made\./)).toBeHidden();
  });

  test('lays the buttons in a row, 14px apart', async ({ page }) => {
    const primary = await page
      .getByRole('link', { name: 'Arrange a free home visit' })
      .boundingBox();
    const whatsapp = await page
      .getByRole('link', { name: 'Get in touch on WhatsApp' })
      .boundingBox();
    if (!primary || !whatsapp) throw new Error('buttons not found');
    expect(whatsapp.y).toBeCloseTo(primary.y, 0);
    expect(whatsapp.x - (primary.x + primary.width)).toBeCloseTo(14, 0);
  });

  test('shows the reassurance points', async ({ page }) => {
    await expect(page.getByText('Free, no-obligation quotation')).toBeVisible();
    await expect(page.getByText('5-year guarantee*', { exact: true })).toBeVisible();
  });

  test('floats the "30+" badge over the photo edge', async ({ page }) => {
    const badge = page.getByText('years at the bench').locator('xpath=../..');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(badge).toHaveCSS('border-top-left-radius', '14px');
    await expect(page.getByText('30+', { exact: true })).toHaveCSS('font-size', '35px');
    const box = await badge.boundingBox();
    const image = await photo(page).boundingBox();
    if (!box || !image) throw new Error('badge or photo not found');
    expect(box.x).toBeCloseTo(image.x - 40, 0);
    expect(box.y).toBeCloseTo(image.y + 448, 0);
  });
});

test.describe('hero on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks copy and photo in one 335px column', async ({ page }) => {
    const copy = await title(page).boundingBox();
    const image = await photo(page).boundingBox();
    if (!copy || !image) throw new Error('hero parts not found');
    expect(image.y).toBeGreaterThan(copy.y + copy.height);
    expect(copy.x).toBeCloseTo(20, 0);
    expect(image.width).toBeCloseTo(335, 0);
    // Figma 26:187: the photo is 335x360 and sits 20px below the buttons.
    expect(image.height).toBeCloseTo(360, 0);
    const buttons = await page
      .getByRole('link', { name: 'Get in touch on WhatsApp' })
      .boundingBox();
    if (!buttons) throw new Error('buttons not found');
    expect(image.y - (buttons.y + buttons.height)).toBeCloseTo(20, 0);
  });

  test('uses the designed mobile type', async ({ page }) => {
    await expect(title(page)).toHaveCSS('font-size', '37px');
    expect(
      await fontSize(page.getByText(/come and see yours being made./).locator('visible=true')),
    ).toBeCloseTo(17, 0);
  });

  test('shows the short eyebrow and lead', async ({ page }) => {
    await expect(eyebrowShort(page)).toBeVisible();
    await expect(eyebrowWide(page)).toBeHidden();
    await expect(page.getByText(/— come and see yours being made\./)).toBeVisible();
    await expect(page.getByText(/welcome to come and see yours/)).toBeHidden();
  });

  test('stacks full-width buttons, 10px apart', async ({ page }) => {
    const primary = await page
      .getByRole('link', { name: 'Arrange a free home visit' })
      .boundingBox();
    const whatsapp = await page
      .getByRole('link', { name: 'Get in touch on WhatsApp' })
      .boundingBox();
    if (!primary || !whatsapp) throw new Error('buttons not found');
    expect(primary.width).toBeCloseTo(335, 0);
    expect(whatsapp.width).toBeCloseTo(335, 0);
    expect(whatsapp.y - (primary.y + primary.height)).toBeCloseTo(10, 0);
  });

  test('leaves out the badge and the reassurance points, like the design', async ({ page }) => {
    await expect(page.getByText('years at the bench')).toBeHidden();
    await expect(page.getByText('5-year guarantee*', { exact: true })).toBeHidden();
  });
});

test.describe('hero in between', () => {
  for (const width of [320, 768, 1023, 1024, 1279, 1280]) {
    test(`has no horizontal overflow at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('keeps the copy readable beside the photo at 1024px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/');
    const copy = await title(page).boundingBox();
    const image = await photo(page).boundingBox();
    if (!copy || !image) throw new Error('hero parts not found');
    expect(image.x).toBeGreaterThan(copy.x + copy.width);
    expect(copy.width).toBeGreaterThan(300);
  });
});

test('keeps each button label on one line at 1024px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/');
  for (const name of ['Arrange a free home visit', 'Get in touch on WhatsApp']) {
    const box = await page.getByRole('link', { name }).boundingBox();
    expect(box?.height).toBeLessThan(60);
  }
});

test('WhatsApp button opens the chat in a new tab', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Get in touch on WhatsApp' });
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+$/);
  await expect(link).toHaveAttribute('target', '_blank');
});

test.describe('hero on a tablet (920)', () => {
  test('centres the copy, buttons and photo in one column', async ({ page }) => {
    await page.setViewportSize({ width: 920, height: 1100 });
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1 });
    const button = page.getByRole('link', { name: 'Arrange a free home visit' });
    for (const element of [heading, button]) {
      const box = await element.boundingBox();
      if (!box) throw new Error('element not found');
      expect(box.x + box.width / 2).toBeCloseTo(460, 0);
    }
    const column = await button.boundingBox();
    expect(column?.width).toBeCloseTo(512, 0);
    await expect(heading).toHaveCSS('text-align', 'center');
  });
});
