import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SAFARI_TAB } from './devices';

const pages = [
  { path: '/privacy-policy', link: 'Privacy policy', title: 'Privacy policy' },
  { path: '/cookie-policy', link: 'Cookie policy', title: 'Cookie policy' },
  { path: '/terms', link: 'Terms', title: 'Website terms of use' },
] as const;

const footer = (page: Page) => page.getByRole('contentinfo');

for (const { path, link, title } of pages) {
  test.describe(`${title} page`, () => {
    test('is reached from the footer of the home page', async ({ page }) => {
      await page.goto('/');
      await footer(page).getByRole('link', { name: link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    });

    test('has one heading, a title, the date of the last change, sections and a way back', async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(`${title} | MPBP Bespoke Joinery`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByText(/^Last updated \d+ \w+ \d{4}$/)).toBeVisible();
      await expect(page.getByText(/draft/i)).toHaveCount(0);
      expect(await page.getByRole('heading', { level: 2 }).count()).toBeGreaterThan(3);
      await expect(page.getByText(/Questions\? Email hello@example\.com\./)).toBeVisible();
      await page.getByRole('link', { name: 'Back to the home page' }).click();
      await expect(page).toHaveURL(/localhost:\d+\/$/);
    });

    test('is open to search engines', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).exclude('[data-logotype]').analyze();
      expect(results.violations).toEqual([]);
    });

    test('shows the same header and footer as the home page', async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(footer(page)).toBeVisible();
      await expect(footer(page).getByText(/Company no\. 01234567/)).toBeVisible();
    });

    test('has no horizontal overflow from 320px to 1440px', async ({ page }) => {
      for (const width of [320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
      }
    });
  });
}

test.describe('cookie settings', () => {
  test('the footer link opens the settings section of the cookie policy', async ({ page }) => {
    await page.goto('/');
    await footer(page).getByRole('link', { name: 'Cookie settings' }).click();
    await expect(page).toHaveURL(/\/cookie-policy#settings$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Cookie settings' })).toBeInViewport();
  });

  test('the section has the id the link points to', async ({ page }) => {
    await page.goto('/cookie-policy');
    await expect(page.locator('section#settings')).toHaveCount(1);
  });
});

test.describe('the home page', () => {
  test('is open to search engines', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('the header on another page', () => {
  test('sends the navigation to the home page sections', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/terms');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Projects' })
      .click();
    await expect(page).toHaveURL(/localhost:\d+\/#projects$/);
    await expect(
      page.getByRole('region', { name: 'A Selection of Our Recent Work' }),
    ).toBeInViewport();
  });

  test('keeps the logo linking home and the call to action pointing at the form', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/privacy-policy');
    const header = page.getByRole('banner');
    await expect(header.getByRole('link', { name: 'MPBP Bespoke Joinery' })).toHaveAttribute(
      'href',
      '/',
    );
    await expect(header.getByRole('link', { name: 'Arrange a free visit' })).toHaveAttribute(
      'href',
      '/#contact',
    );
  });

  test('opens the mobile menu on a phone, and a menu link goes to the home page', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/cookie-policy');
    // Astro drops its `ssr` mark before React has attached the click handlers, so wait until React
    // has taken over the menu button itself (it leaves `__reactProps$…` on the element).
    await page.waitForFunction(() => {
      const button = document.querySelector('header button');
      return button !== null && Object.keys(button).some((key) => key.startsWith('__reactProps'));
    });
    await page.getByRole('button', { name: 'Menu' }).click();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Contact' })
      .click();
    await expect(page).toHaveURL(/localhost:\d+\/#contact$/);
  });

  test('has a working skip link', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await page.goto('/terms');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});
