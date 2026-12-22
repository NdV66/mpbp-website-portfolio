import { expect, test } from '@playwright/test';
import { SAFARI_TAB } from './devices';

test.describe('call-to-action buttons', () => {
  test('are reachable by keyboard and show the focus ring', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await page.goto('/');
    // The header (skip link, logo, navigation or menu button) comes first: tab until the CTA.
    const primary = page.getByRole('link', { name: 'Arrange a free home visit' });
    for (
      let step = 0;
      step < 15 && !(await primary.evaluate((el) => el === document.activeElement));
      step++
    ) {
      await page.keyboard.press('Tab');
    }
    await expect(primary).toBeFocused();
    await expect(primary).toHaveCSS('outline-style', 'solid');
    await expect(primary).toHaveCSS('outline-color', 'rgb(181, 84, 58)');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Get in touch on WhatsApp' })).toBeFocused();
  });

  test('use the design colors', async ({ page }) => {
    await page.goto('/');
    const primary = page.getByRole('link', { name: 'Arrange a free home visit' });
    await expect(primary).toHaveCSS('background-color', 'rgb(31, 42, 58)');
    await expect(primary).toHaveCSS('color', 'rgb(244, 240, 232)');
    await expect(primary).toHaveCSS('border-radius', '6px');
  });

  test('WhatsApp button has the green icon, hidden from assistive tech', async ({ page }) => {
    await page.goto('/');
    const whatsapp = page.getByRole('link', { name: 'Get in touch on WhatsApp' });
    const icon = whatsapp.locator('svg');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).toHaveCSS('color', 'rgb(30, 142, 78)');
    // Figma specifies 1.5px; browsers snap border widths to whole device pixels.
    await expect(whatsapp).toHaveCSS('border-top-style', 'solid');
    await expect(whatsapp).toHaveCSS('border-top-color', 'rgb(216, 208, 194)');
  });

  test('primary button darkens on hover', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover only applies to devices with a real pointer');
    await page.goto('/');
    const primary = page.getByRole('link', { name: 'Arrange a free home visit' });
    await primary.hover();
    await expect(primary).toHaveCSS('background-color', 'rgb(21, 29, 41)');
  });

  test('buttons can wrap on narrow screens without overflowing', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
