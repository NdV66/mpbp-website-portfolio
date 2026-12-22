import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SAFARI_TAB } from './devices';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** The temporary text logo is excluded from contrast (the final logo replaces it). */
const scan = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(TAGS)
    .exclude('[data-logotype]')
    .analyze();
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 4),
  }));
};

const hydrateAll = async (page: Page) => {
  // Scroll the whole page once so every `client:visible` island loads, then wait for them.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 300) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
};

test.describe('axe, whole page', () => {
  for (const [name, width, height] of [
    ['phone 320', 320, 640],
    ['phone 375', 375, 800],
    ['tablet 768', 768, 1024],
    ['laptop 1024', 1024, 768],
    ['desktop 1440', 1440, 900],
  ] as const) {
    test(`home page at ${name} has no violations`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await hydrateAll(page);
      expect(await scan(page)).toEqual([]);
    });
  }

  for (const path of ['/privacy-policy', '/cookie-policy', '/terms']) {
    test(`${path} has no violations`, async ({ page }) => {
      await page.goto(path);
      expect(await scan(page)).toEqual([]);
    });
  }
});

test.describe('axe, interactive states', () => {
  test('open mobile menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(await scan(page)).toEqual([]);
  });

  test('enquiry form showing its errors', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await hydrateAll(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByRole('group', { name: 'Please fix the following' })).toBeVisible();
    expect(await scan(page)).toEqual([]);
  });

  test('projects filtered to one type', async ({ page }) => {
    // No colour transition: axe must judge the chip's final colours, not a frame on the way.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await hydrateAll(page);
    const filters = page
      .getByRole('group')
      .filter({ has: page.getByRole('button', { name: 'Doors' }) });
    await filters.getByRole('button', { name: 'Doors' }).first().click();
    expect(await scan(page)).toEqual([]);
  });
});

test.describe('keyboard', () => {
  test('every stop of the tab order shows a visible focus indicator', async ({
    page,
    browserName,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'Keyboard order is checked on desktop.');
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await hydrateAll(page);
    const seen: string[] = [];
    const problems: string[] = [];
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const hasOutline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
        const hasShadow = style.boxShadow !== 'none';
        const rect = el.getBoundingClientRect();
        const label =
          el.getAttribute('aria-label') ?? (el.textContent || el.tagName).trim().slice(0, 30);
        return {
          label: `${el.tagName.toLowerCase()}: ${label}`,
          visible: hasOutline || hasShadow,
          size: rect.width * rect.height,
        };
      });
      if (!info) break;
      if (seen.includes(info.label) && seen.length > 5 && seen[0] === info.label) break;
      seen.push(info.label);
      if (!info.visible && info.size > 0) problems.push(info.label);
    }
    expect(seen.length).toBeGreaterThan(30);
    expect(problems).toEqual([]);
  });

  test('a skip link or the first stop leads somewhere useful', async ({
    page,
    browserName,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'Keyboard order is checked on desktop.');
    test.skip(browserName === 'webkit', SAFARI_TAB);
    await page.goto('/');
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() =>
      (document.activeElement as HTMLElement).innerText.trim(),
    );
    expect(first.length).toBeGreaterThan(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('turns smooth scrolling and long transitions off', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    const longest = await page.evaluate(() => {
      let max = 0;
      for (const el of document.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        for (const d of [...s.transitionDuration.split(','), ...s.animationDuration.split(',')]) {
          max = Math.max(max, parseFloat(d) * (d.trim().endsWith('ms') ? 0.001 : 1));
        }
      }
      return max;
    });
    expect(longest).toBeLessThan(0.05);
  });
});

test.describe('zoom and reflow', () => {
  // The test injects its own styles, which the content security policy would refuse.
  test.use({ bypassCSP: true });

  test('text at 200% still fits at a 320px-wide viewport (WCAG 1.4.4, 1.4.10)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await hydrateAll(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('landmarks: one main, a banner and a contentinfo, and a single h1', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });
});
