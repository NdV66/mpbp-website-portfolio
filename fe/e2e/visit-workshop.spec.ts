import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) =>
  page.getByRole('region', { name: 'Come and see your joinery being made', exact: true });
const places = (page: Page) =>
  section(page).getByRole('list', { name: 'Where to find us' }).getByRole('listitem');
const photo = (page: Page) =>
  section(page)
    .getByRole('img', { name: 'Two joiners assembling a window frame in the workshop' })
    .locator('xpath=..');

test.describe('visit the workshop on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('is a dark band, 888px tall: the design 824px plus the longer introduction', async ({
    page,
  }) => {
    await expect(section(page)).toHaveCSS('background-color', 'rgb(21, 29, 41)');
    const box = await section(page).boundingBox();
    expect(Math.abs((box?.height ?? 0) - 888)).toBeLessThan(3);
  });

  test('puts a 560x600 photo left of the copy, 96px apart', async ({ page }) => {
    const image = await photo(page).boundingBox();
    const heading = await section(page).getByRole('heading', { level: 2 }).boundingBox();
    if (!image || !heading) throw new Error('photo or heading not found');
    expect(image.x).toBeCloseTo(120, 0);
    expect(image.width).toBeCloseTo(560, 0);
    expect(image.height).toBeCloseTo(600, 0);
    expect(heading.x - (image.x + image.width)).toBeCloseTo(96, 0);
    await expect(photo(page)).toHaveCSS('border-top-left-radius', '16px');
  });

  test('uses the designed type and colors', async ({ page }) => {
    await expect(section(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '40px');
    await expect(section(page).getByRole('heading', { level: 2 })).toHaveCSS(
      'color',
      'rgb(244, 240, 232)',
    );
    const lead = section(page).getByText(/We’re a proud family-run business/);
    await expect(lead).toHaveCSS('font-size', '19px');
    await expect(lead).toHaveCSS('color', 'rgb(179, 186, 198)');
    await expect(section(page).getByText('Made locally. Made by hand.')).toHaveCSS(
      'color',
      'rgb(235, 201, 187)',
    );
  });

  test('puts the showroom and the workshop side by side with a brick rule and a pin', async ({
    page,
  }) => {
    const showroom = await places(page).nth(0).boundingBox();
    const workshop = await places(page).nth(1).boundingBox();
    if (!showroom || !workshop) throw new Error('places not found');
    expect(workshop.y).toBeCloseTo(showroom.y, 0);
    expect(workshop.x - (showroom.x + showroom.width)).toBeCloseTo(24, 0);
    const place = places(page).first();
    await expect(place).toHaveCSS('border-left-width', '2px');
    await expect(place).toHaveCSS('border-left-color', 'rgb(181, 84, 58)');
    await expect(place).toHaveCSS('padding-left', '20px');
    await expect(place.getByRole('heading', { level: 3 }).locator('svg')).toBeVisible();
    await expect(place.getByText('Hennerton Golf Club, Wargrave, RG10 8LT')).toHaveCSS(
      'font-size',
      '16px',
    );
    await expect(place.getByText('Mon–Fri 7:30–16:30 · Sat 7:30–13:00')).toHaveCSS(
      'font-size',
      '14px',
    );
  });

  test('has a cream call to action that points to the contact form', async ({ page }) => {
    const cta = section(page).getByRole('link', { name: 'Arrange a visit' });
    await expect(cta).toHaveAttribute('href', '#contact');
    await expect(cta).toHaveCSS('background-color', 'rgb(244, 240, 232)');
    await expect(cta).toHaveCSS('color', 'rgb(31, 42, 58)');
    const box = await cta.boundingBox();
    expect(box?.width).toBeLessThan(300);
  });
});

test.describe('visit the workshop on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('stacks a 335x280 photo above the copy, about 1120px tall: the design 903px plus the longer introduction, the showroom directions link and the second workshop address', async ({
    page,
  }) => {
    const image = await photo(page).boundingBox();
    const heading = await section(page).getByRole('heading', { level: 2 }).boundingBox();
    if (!image || !heading) throw new Error('photo or heading not found');
    expect(image.width).toBeCloseTo(335, 0);
    expect(image.height).toBeCloseTo(280, 0);
    expect(heading.y).toBeGreaterThan(image.y + image.height);
    const box = await section(page).boundingBox();
    expect(Math.abs((box?.height ?? 0) - 1120)).toBeLessThan(3);
  });

  test('uses the mobile heading and lead sizes', async ({ page }) => {
    await expect(section(page).getByRole('heading', { level: 2 })).toHaveCSS('font-size', '28px');
    await expect(section(page).getByText(/We’re a proud family-run business/)).toHaveCSS(
      'font-size',
      '16px',
    );
  });

  test('stacks the places, 24px apart, without pins and with 16px padding', async ({ page }) => {
    const showroom = await places(page).nth(0).boundingBox();
    const workshop = await places(page).nth(1).boundingBox();
    if (!showroom || !workshop) throw new Error('places not found');
    expect(workshop.y - (showroom.y + showroom.height)).toBeCloseTo(24, 0);
    expect(showroom.width).toBeCloseTo(335, 0);
    const place = places(page).first();
    await expect(place.getByRole('heading', { level: 3 }).locator('svg')).toBeHidden();
    await expect(place).toHaveCSS('padding-left', '16px');
    await expect(place.getByRole('heading', { level: 3 })).toHaveCSS('color', 'rgb(235, 201, 187)');
  });

  test('stretches the call to action across the column', async ({ page }) => {
    const cta = await section(page).getByRole('link', { name: 'Arrange a visit' }).boundingBox();
    expect(cta?.width).toBeCloseTo(335, 0);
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
