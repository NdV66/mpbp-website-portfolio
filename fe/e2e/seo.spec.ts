import { expect, test, type Page } from '@playwright/test';

const SITE = 'https://mpbpgroupltd.co.uk';

const meta = (page: Page, property: string) =>
  page.locator(`meta[property="${property}"]`).getAttribute('content');

test('the home page describes itself to search engines and link previews', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/`);
  expect(await meta(page, 'og:title')).toBe(await page.title());
  expect(await meta(page, 'og:url')).toBe(`${SITE}/`);
  expect(await meta(page, 'og:image')).toBe(`${SITE}/og-image.png`);

  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const business = JSON.parse(json ?? '') as Record<string, unknown>;
  expect(business['@type']).toBe('HomeAndConstructionBusiness');
  expect(business['name']).toBe('MPBP Bespoke Joinery');
});

test('legal pages have their own canonical address, without the business data', async ({
  page,
}) => {
  await page.goto('/terms');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/terms/`);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('the not found page has no canonical address', async ({ page }) => {
  await page.goto('/nothing-here');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('every icon and picture the head names exists', async ({ page, request }) => {
  await page.goto('/');
  const named = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  expect(named).toHaveLength(4);
  const manifest = (await (await request.get('/site.webmanifest')).json()) as {
    icons: { src: string }[];
  };
  for (const path of [...named, ...manifest.icons.map((icon) => icon.src), '/og-image.png']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});

test('robots.txt blocks nothing and the sitemap lists every page', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).not.toContain('Disallow');
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/<loc>[^<]+<\/loc>/g)).toEqual(
    ['/', '/privacy-policy/', '/cookie-policy/', '/terms/'].map(
      (path) => `<loc>${SITE}${path}</loc>`,
    ),
  );
});
