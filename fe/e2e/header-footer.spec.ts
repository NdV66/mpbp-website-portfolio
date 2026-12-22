import { expect, test, type Page } from '@playwright/test';
import { SAFARI_TAB } from './devices';

const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu' });
const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test.describe('header on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('shows the navigation and the call to action, not the menu button', async ({ page }) => {
    await expect(mainNav(page)).toBeVisible();
    await expect(mainNav(page).getByRole('link')).toHaveCount(5);
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Arrange a free visit' }),
    ).toBeVisible();
    await expect(menuButton(page)).toBeHidden();
  });

  test('uses the designed spacing and colors', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'tablet',
      'An iPad is at most 1180 px wide; its emulation shrinks a 1440 px page, so a 1 px line measures 0.8 px.',
    );
    const header = page.getByRole('banner');
    await expect(header).toHaveCSS('background-color', 'rgb(244, 240, 232)');
    await expect(header).toHaveCSS('border-bottom-width', '1px');
    await expect(mainNav(page).getByRole('link').first()).toHaveCSS('font-size', '15px');
    const links = await mainNav(page).getByRole('link').all();
    const first = await links[0]?.boundingBox();
    const second = await links[1]?.boundingBox();
    if (!first || !second) throw new Error('links not found');
    expect(second.x - (first.x + first.width)).toBeCloseTo(36, 0);
  });
});

test.describe('header on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('shows the logo and the menu button, with the navigation tucked away', async ({ page }) => {
    await expect(menuButton(page)).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(mainNav(page)).toBeHidden();
    const box = await menuButton(page).boundingBox();
    expect(box?.width).toBeCloseTo(44, 0);
    expect(box?.height).toBeCloseTo(44, 0);
    // Figma 26:184: a stone square with 6px corners.
    await expect(menuButton(page)).toHaveCSS('background-color', 'rgb(232, 225, 213)');
    await expect(menuButton(page)).toHaveCSS('border-top-left-radius', '6px');
  });

  test('opens the menu, then closes it with the button', async ({ page }) => {
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(mainNav(page)).toBeVisible();
    await menuButton(page).click();
    await expect(mainNav(page)).toBeHidden();
  });

  test('closes on Escape and returns focus to the button', async ({ page }) => {
    await menuButton(page).click();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(mainNav(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  });

  test('closes when a link is followed and scrolls to its section', async ({ page }) => {
    await menuButton(page).click();
    await mainNav(page).getByRole('link', { name: 'Projects' }).click();
    await expect(mainNav(page)).toBeHidden();
    await expect(page).toHaveURL(/#projects$/);
  });

  test('stops the page behind the open menu from scrolling', async ({ page }) => {
    await menuButton(page).click();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await menuButton(page).click();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('keeps keyboard focus inside the header while the menu is open', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await menuButton(page).click();
    for (let step = 0; step < 12; step++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(
        () => document.querySelector('header')?.contains(document.activeElement) ?? false,
      );
      expect(inside).toBe(true);
    }
  });

  test('closes itself when the window grows to the desktop layout', async ({ page }) => {
    await menuButton(page).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect(mainNav(page)).toBeVisible();
  });
});

test.describe('skip link', () => {
  test('is the first Tab stop and jumps to the main content', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('footer', () => {
  test('is a dark landmark with the company details', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toHaveCSS('background-color', 'rgb(21, 29, 41)');
    await expect(footer.getByRole('heading', { name: 'Showroom' })).toBeVisible();
    await expect(footer.getByText('Hennerton Golf Club')).toBeVisible();
    await expect(footer.getByText(/Company no\. 01234567/)).toBeVisible();
  });

  test('has working contact links', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'hello@example.com' })).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    );
    for (const [name, href] of [
      ['Facebook', 'https://www.facebook.com/profile.php?id=61582845733174'],
      ['Instagram', 'https://www.instagram.com/mpbpgroupltd/'],
    ] as const) {
      const link = footer.getByRole('link', { name });
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('puts short columns side by side and wide ones below on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    const box = (name: string) => footer.getByRole('heading', { name }).boundingBox();
    const [services, contact, showroom, workshop] = await Promise.all([
      box('Services'),
      box('Contact'),
      box('Showroom'),
      box('Workshop'),
    ]);
    if (!services || !contact || !showroom || !workshop) throw new Error('headings not found');
    expect(contact.y).toBeCloseTo(services.y, 0);
    expect(contact.x).toBeGreaterThan(services.x + 100);
    expect(showroom.y).toBeGreaterThan(services.y + 100);
    expect(workshop.y).toBeGreaterThan(showroom.y);
  });

  test('lays the four columns in one row on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    const ys = await Promise.all(
      ['Services', 'Showroom', 'Workshop', 'Contact'].map(
        async (name) => (await footer.getByRole('heading', { name }).boundingBox())?.y,
      ),
    );
    expect(new Set(ys.map((y) => Math.round(y ?? -1))).size).toBe(1);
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
