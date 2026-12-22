import { expect, test } from '@playwright/test';

test.describe('logo', () => {
  test('is one link home with a readable name', async ({ page }) => {
    await page.goto('/');
    const logo = page.getByRole('banner').getByRole('link', { name: 'MPBP Bespoke Joinery' });
    await expect(logo).toHaveAttribute('href', '/');
  });

  test('matches the designed wordmark', async ({ page }) => {
    await page.goto('/');
    const logo = page.getByRole('banner').getByRole('link', { name: 'MPBP Bespoke Joinery' });
    const name = logo.getByText('MPBP', { exact: true });
    await expect(name).toHaveCSS('font-size', '24px');
    await expect(name).toHaveCSS('color', 'rgb(31, 42, 58)');
    await expect(logo.getByText('Bespoke Joinery')).toHaveCSS('color', 'rgb(181, 84, 58)');
    await expect(logo.getByText('Bespoke Joinery')).toHaveCSS('font-style', 'italic');
  });

  test('door mark has the designed size and a brick threshold', async ({ page }) => {
    await page.goto('/');
    const mark = page
      .getByRole('banner')
      .getByRole('link', { name: 'MPBP Bespoke Joinery' })
      .locator('svg');
    const box = await mark.boundingBox();
    expect(box?.width).toBeCloseTo(30, 0);
    expect(box?.height).toBeCloseTo(41, 0);
    await expect(mark.locator('path').last()).toHaveCSS('fill', 'rgb(181, 84, 58)');
  });

  test('has a dark variant in the footer', async ({ page }) => {
    await page.goto('/');
    const logo = page.getByRole('contentinfo').getByRole('link', { name: 'MPBP Bespoke Joinery' });
    await expect(logo.getByText('MPBP', { exact: true })).toHaveCSS('color', 'rgb(244, 240, 232)');
    await expect(logo.getByText('Bespoke Joinery')).toHaveCSS('color', 'rgb(235, 201, 187)');
  });
});
