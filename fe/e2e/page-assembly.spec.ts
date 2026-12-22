import { expect, test, type Page } from '@playwright/test';

const header = (page: Page) => page.getByRole('banner');
const quickContact = (page: Page) => page.getByRole('complementary', { name: 'Quick contact' });

/** Distance between the bottom of the header and the top of a section, after an anchor jump. */
async function gapBelowHeader(page: Page, sectionId: string): Promise<number> {
  const headerBox = await header(page).boundingBox();
  const sectionBox = await page.locator(`#${sectionId}`).boundingBox();
  if (!headerBox || !sectionBox) throw new Error('header or section not found');
  return sectionBox.y - (headerBox.y + headerBox.height);
}

for (const { name, size } of [
  { name: 'desktop (1440)', size: { width: 1440, height: 900 } },
  { name: 'phone (375)', size: { width: 375, height: 800 } },
]) {
  test.describe(`sticky header and anchors on ${name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
    });

    test('keeps the header at the top while scrolling', async ({ page }) => {
      await page.evaluate(() => {
        window.scrollTo(0, 3000);
      });
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2500);
      const box = await header(page).boundingBox();
      expect(box?.y).toBe(0);
    });

    test('stops anchor targets just below the header, never under it', async ({ page }) => {
      await page.goto('/#projects');
      // Smooth scrolling: wait until the page has settled just below the header.
      await expect.poll(() => gapBelowHeader(page, 'projects'), { timeout: 5000 }).toBeLessThan(40);
      expect(await gapBelowHeader(page, 'projects')).toBeGreaterThanOrEqual(0);
    });
  });
}

test.describe('page order', () => {
  test('assembles every section in the designed order', async ({ page }) => {
    await page.goto('/');
    const ids = await page
      .locator('main section[id]')
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(ids).toEqual([
      'windows-doors',
      'services',
      'process',
      'visit',
      'projects',
      'before-after',
      'reviews',
      'areas',
      'contact',
    ]);
  });
});

test.describe('quick contact bar', () => {
  test('on a phone it sticks to the bottom with the WhatsApp link and the main button', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const bar = quickContact(page);
    await expect(bar).toBeVisible();
    const box = await bar.boundingBox();
    expect(box && Math.round(box.y + box.height)).toBe(800);
    await expect(bar.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute(
      'href',
      /wa\.me/,
    );
    await expect(bar.getByRole('link', { name: 'Arrange a free visit' })).toBeVisible();
  });

  test('stays in view after scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.evaluate(() => {
      window.scrollTo(0, 4000);
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(3500);
    await expect(quickContact(page)).toBeInViewport();
  });

  test('does not cover the footer at the end of the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await expect
      .poll(() => page.evaluate(() => window.innerHeight + window.scrollY))
      .toBeGreaterThanOrEqual(await page.evaluate(() => document.body.scrollHeight - 1));
    const footerBox = await page.getByRole('contentinfo').boundingBox();
    const barBox = await quickContact(page).boundingBox();
    if (!footerBox || !barBox) throw new Error('footer or bar not found');
    expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(barBox.y + 1);
  });

  test('the main button jumps to the contact form', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    // Only exists on a dev server (reused locally): it floats over the bottom of the screen.
    // Removed, not hidden with an injected style, which the content security policy would refuse.
    await page.evaluate(() => document.querySelector('astro-dev-toolbar')?.remove());
    await quickContact(page).getByRole('link', { name: 'Arrange a free visit' }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test('has a button that calls the business', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await expect(quickContact(page).getByRole('link')).toHaveCount(3);
    await expect(quickContact(page).locator('a[href="tel:+447700900456"]')).toBeVisible();
  });

  test('links the phone number in the footer and the contact section', async ({ page }) => {
    await page.goto('/');
    for (const area of [page.getByRole('contentinfo'), page.locator('#contact')]) {
      await expect(area.getByRole('link', { name: /07700 900456/ })).toHaveAttribute(
        'href',
        'tel:+447700900456',
      );
    }
  });

  test('is hidden on desktop, where the header carries the call to action', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(quickContact(page)).toBeHidden();
  });
});
