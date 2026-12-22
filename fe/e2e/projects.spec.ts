import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const section = (page: Page) =>
  page.getByRole('region', { name: 'A Selection of Our Recent Work', exact: true });
const filters = (page: Page) =>
  section(page).getByRole('group', { name: 'Filter projects by type' });
const chip = (page: Page, name: string) => filters(page).getByRole('button', { name, exact: true });
const cards = (page: Page) => section(page).getByRole('listitem');
const visibleCards = (page: Page) => cards(page).locator('visible=true');
const showMore = (page: Page) => section(page).getByRole('button', { name: 'Show more projects' });

// The island hydrates when it scrolls into view (client:visible).
const hydrate = async (page: Page) => {
  await section(page).scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('astro-island[component-url*="Projects"][ssr]'),
  );
};

test.describe('projects on desktop (1440)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('has the designed heading, with the filters on the right', async ({ page }) => {
    const heading = section(page).getByRole('heading', { level: 2 });
    await expect(heading).toHaveText('A Selection of Our Recent Work');
    await expect(heading).toHaveCSS('font-size', '40px');
    const title = await heading.boundingBox();
    const chips = await chip(page, 'Other').boundingBox();
    if (!title || !chips) throw new Error('heading or filters not found');
    expect(chips.x).toBeGreaterThan(title.x + title.width);
    expect(chips.x + chips.width).toBeCloseTo(1320, 0);
  });

  test('starts with six cards in two rows of three, 24px apart, 48px between rows', async ({
    page,
  }) => {
    await expect(visibleCards(page)).toHaveCount(6);
    const boxes = await visibleCards(page).evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width } = item.getBoundingClientRect();
        return { x, y, width };
      }),
    );
    const [a, b, c, , , f] = boxes;
    if (!a || !b || !c || !f) throw new Error('cards not found');
    expect(a.width).toBeCloseTo(384, 0);
    expect(b.x - (a.x + a.width)).toBeCloseTo(24, 0);
    expect(c.x + c.width).toBeCloseTo(1320, 0);
    expect(b.y).toBeCloseTo(a.y, 0);
    const photoBottom = a.y + 320;
    const secondRowPhotoTop = f.y;
    // Row pitch = photo 320 + text block + 48px gap.
    expect(secondRowPhotoTop - photoBottom).toBeGreaterThan(48);
  });

  test('uses 320px photos and the designed card text', async ({ page }) => {
    const card = visibleCards(page).first();
    const photo = await card
      .getByRole('img', { name: 'White bay window with a seat, looking out onto a garden' })
      .locator('xpath=..')
      .boundingBox();
    expect(photo?.height).toBeCloseTo(320, 0);
    await expect(card.getByRole('heading', { level: 3 })).toHaveText(
      'Bespoke Bay Window with Built-in Seating',
    );
    await expect(card.getByText('Windows', { exact: true })).toBeVisible();
  });

  test('shows the secondary "Show more projects" button, centred', async ({ page }) => {
    await expect(showMore(page)).toBeVisible();
    await expect(showMore(page)).toHaveCSS('border-top-color', 'rgb(26, 29, 34)');
    const box = await showMore(page).boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0) / 2).toBeCloseTo(720, 0);
  });

  test('is 1443px tall: the design 1279px plus the introduction and longer titles', async ({
    page,
  }) => {
    const box = await section(page).boundingBox();
    expect(Math.abs((box?.height ?? 0) - 1443)).toBeLessThan(3);
  });

  test('filters the cards by type and announces the count', async ({ page }) => {
    await hydrate(page);
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'true');
    await chip(page, 'Doors').click();
    await expect(chip(page, 'Doors')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'All')).toHaveAttribute('aria-pressed', 'false');
    await expect(visibleCards(page)).toHaveCount(5);
    await expect(section(page).getByRole('status')).toHaveText('Showing 5 projects');
    await expect(showMore(page)).toBeHidden();
    await chip(page, 'Stairs').click();
    await expect(visibleCards(page)).toHaveCount(4);
    await chip(page, 'Other').click();
    await expect(visibleCards(page)).toHaveCount(4);
    await expect(visibleCards(page).first().getByRole('heading', { level: 3 })).toHaveText(
      'Bespoke Fitted Library',
    );
    await chip(page, 'All').click();
    await expect(visibleCards(page)).toHaveCount(6);
  });

  test('reveals the remaining projects with "Show more" and then hides the button', async ({
    page,
  }) => {
    await hydrate(page);
    await showMore(page).click();
    await expect(visibleCards(page)).toHaveCount(12);
    await showMore(page).click();
    await expect(visibleCards(page)).toHaveCount(18);
    await expect(showMore(page)).toBeHidden();
    await expect(section(page).getByRole('status')).toHaveText('Showing 18 projects');
  });

  test('resets "Show more" when the filter changes', async ({ page }) => {
    await hydrate(page);
    await showMore(page).click();
    await chip(page, 'Other').click();
    await expect(visibleCards(page)).toHaveCount(4);
    await chip(page, 'All').click();
    await expect(visibleCards(page)).toHaveCount(6);
    await expect(showMore(page)).toBeVisible();
  });

  test('works from the keyboard', async ({ page }) => {
    await hydrate(page);
    await chip(page, 'Windows').focus();
    await page.keyboard.press('Enter');
    await expect(chip(page, 'Windows')).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleCards(page)).toHaveCount(5);
  });

  test('is reached from the header navigation', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Projects' })
      .click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(section(page)).toBeInViewport();
  });
});

test.describe('projects on a phone (375)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
  });

  test('shows three cards, stacked and 24px apart, 335px wide', async ({ page }) => {
    await expect(visibleCards(page)).toHaveCount(3);
    const first = await visibleCards(page).nth(0).boundingBox();
    const second = await visibleCards(page).nth(1).boundingBox();
    if (!first || !second) throw new Error('cards not found');
    expect(first.width).toBeCloseTo(335, 0);
    expect(second.y - (first.y + first.height)).toBeCloseTo(24, 0);
    expect(first.height).toBeCloseTo(409, 0);
  });

  test('runs the filter chips to the screen edges, 24px below the heading', async ({ page }) => {
    const group = await filters(page).boundingBox();
    const first = await chip(page, 'All').boundingBox();
    const heading = await section(page).getByRole('heading', { level: 2 }).boundingBox();
    if (!group || !first || !heading) throw new Error('filters or heading not found');
    expect(group.x).toBeLessThan(1);
    expect(group.x + group.width).toBeGreaterThan(374);
    expect(first.x).toBeCloseTo(20, 0);
    expect(first.y - (heading.y + heading.height)).toBeCloseTo(24, 0);
  });

  test('scrolls the filter chips sideways instead of overflowing the page', async ({ page }) => {
    const metrics = await filters(page).evaluate((el) => ({
      scrollable: el.scrollWidth > el.clientWidth,
      overflowX: getComputedStyle(el).overflowX,
    }));
    expect(metrics.overflowX).toBe('auto');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('stretches the button, which reveals the rest of the projects', async ({ page }) => {
    const box = await showMore(page).boundingBox();
    expect(box?.width).toBeCloseTo(335, 0);
    await hydrate(page);
    await showMore(page).click();
    await expect(visibleCards(page)).toHaveCount(12);
    await showMore(page).click();
    await expect(visibleCards(page)).toHaveCount(18);
    await expect(showMore(page)).toBeHidden();
  });

  test('is about 1774px tall: the design 1570px plus the introduction and longer titles', async ({
    page,
  }) => {
    const box = await section(page).boundingBox();
    expect(Math.abs((box?.height ?? 0) - 1774)).toBeLessThan(4);
  });
});

test.describe('projects in between', () => {
  test('uses two columns at 768px, three at 1024px', async ({ page }) => {
    const columns = async (width: number) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const ys = await visibleCards(page).evaluateAll((items) =>
        items.map((item) => Math.round(item.getBoundingClientRect().y)),
      );
      return ys.filter((y) => y === ys[0]).length;
    };
    expect(await columns(768)).toBe(2);
    expect(await columns(1024)).toBe(3);
  });

  for (const width of [320, 375, 768, 1023, 1024, 1279, 1280, 1440]) {
    test(`has no horizontal overflow at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
});

test.describe('enlarging a photo', () => {
  const dialog = (page: Page) => page.getByRole('dialog', { name: 'Project photo' });
  const opener = (page: Page) =>
    page.getByRole('button', { name: 'Enlarge photo: Bespoke Bay Window with Built-in Seating' });

  async function open(page: Page) {
    await page.goto('/');
    await hydrate(page);
    await opener(page).click();
    await expect(dialog(page)).toBeVisible();
  }

  test('loads the large picture only when asked, and shows it', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    await page.goto('/');
    await hydrate(page);
    const before = requested.length;
    await opener(page).click();
    const picture = dialog(page).getByRole('img');
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0);
    const src = await picture.evaluate((img: HTMLImageElement) => img.src);
    expect(requested.slice(before)).toContain(src);
    expect(requested.slice(0, before)).not.toContain(src);
    await expect(dialog(page).getByText('1 of 18')).toBeVisible();
  });

  test('moves with the arrows, closes with Esc and returns to the photo', async ({ page }) => {
    await open(page);
    await page.keyboard.press('ArrowRight');
    await expect(dialog(page).getByText('2 of 18')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Previous photo' }).click();
    await expect(dialog(page).getByText('1 of 18')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(opener(page)).toBeFocused();
  });

  test('walks through the chosen filter only', async ({ page }) => {
    await page.goto('/');
    await hydrate(page);
    await chip(page, 'Stairs').click();
    await page.getByRole('button', { name: 'Enlarge photo: Bespoke Curved Staircase' }).click();
    await expect(dialog(page).getByText(/ of 4$/)).toBeVisible();
  });

  test('fits a 320px screen, locks the page and passes the accessibility scan', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    const box = await dialog(page).boundingBox();
    expect(box?.width).toBeCloseTo(320, 0);
    for (const name of ['Close', 'Previous photo', 'Next photo']) {
      await expect(dialog(page).getByRole('button', { name })).toBeInViewport({ ratio: 1 });
    }
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    const { violations } = await new AxeBuilder({ page }).include('dialog').analyze();
    expect(violations).toEqual([]);
  });
});
