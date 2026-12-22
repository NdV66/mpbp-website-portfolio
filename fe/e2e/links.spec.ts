import { expect, test } from '@playwright/test';

const PAGES = ['/', '/privacy-policy/', '/cookie-policy/', '/terms/', '/no-such-page'];

for (const path of PAGES) {
  test(`every link within the site leads somewhere, from ${path}`, async ({ page }) => {
    await page.goto(path);
    const targets = await page.locator('a[href]').evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLAnchorElement).href))
        .filter((url) => url.origin === location.origin)
        .map((url) => ({ pathname: url.pathname, id: decodeURIComponent(url.hash.slice(1)) })),
    );
    expect(targets.length).toBeGreaterThan(5);

    const wanted = new Map<string, Set<string>>();
    for (const { pathname, id } of targets) {
      const ids = wanted.get(pathname) ?? new Set<string>();
      if (id) ids.add(id);
      wanted.set(pathname, ids);
    }

    for (const [pathname, ids] of wanted) {
      const response = await page.goto(pathname);
      // A link on the 404 page may point back at it (the skip link does).
      expect(response?.status(), pathname).toBe(pathname === path && path === PAGES[4] ? 404 : 200);
      for (const id of ids) {
        await expect(page.locator(`[id="${id}"]`), `${pathname}#${id}`).toHaveCount(1);
      }
    }
  });
}
