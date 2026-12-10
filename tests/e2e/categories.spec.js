import AxeBuilder from '@axe-core/playwright';

import { expect, hasHorizontalOverflow, test } from './fixtures.js';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test.describe('Phase 04 — Shop by Category & Product Card', () => {
  test('renders Shop by Category immediately below the hero with valid portrait photos and navigation', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.getByTestId('cinematic-hero');
    const categories = page.getByTestId('shop-by-category');

    const [heroBox, catBox] = await Promise.all([hero.boundingBox(), categories.boundingBox()]);
    expect(catBox.y).toBeGreaterThanOrEqual(Math.floor(heroBox.y + heroBox.height - 2));

    await categories.scrollIntoViewIfNeeded();
    await expect(categories).toHaveAttribute('data-revealed', 'true');
    await expect(categories.getByText('Find Your Signature')).toBeVisible();
    await expect(
      categories.getByRole('heading', { level: 2, name: 'Discover Your Style.' }),
    ).toBeVisible();
    await expect(categories.getByText('Pieces for every expression of you.')).toBeVisible();

    const links = categories.getByRole('link');
    await expect(links).toHaveCount(4);

    // Ensure lazy portrait images decode cleanly with portrait proportions
    const imgs = await categories.locator('img').evaluateAll((list) =>
      list.map((img) => ({
        complete: img.complete,
        w: img.naturalWidth,
        h: img.naturalHeight,
      })),
    );
    for (const img of imgs) {
      expect(img.complete).toBe(true);
      expect(img.w).toBeGreaterThan(0);
      expect(img.h).toBeGreaterThan(img.w);
    }

    // Category link navigates cleanly without breaking the hero
    await links.first().click();
    await expect(page).toHaveURL(/\/shop\/rings$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rings' })).toBeVisible();
  });

  test('desktop layout uses 4 balanced columns (20-28px gap) and hover elevates without layout shift', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Desktop column & fine-pointer check');
    await page.goto('/');
    const gallery = page.getByTestId('category-gallery');
    await gallery.scrollIntoViewIfNeeded();
    await expect(page.getByTestId('shop-by-category')).toHaveAttribute('data-revealed', 'true');

    const layout = await gallery.evaluate((el) => {
      const style = getComputedStyle(el);
      const items = [...el.children].map((node) => node.getBoundingClientRect());
      return {
        colCount: style.gridTemplateColumns.split(' ').length,
        gap: parseFloat(style.columnGap),
        tops: items.map((r) => Math.round(r.y)),
        heights: items.map((r) => Math.round(r.height)),
      };
    });
    expect(layout.colCount).toBe(4);
    expect(layout.gap).toBeGreaterThanOrEqual(20);
    expect(layout.gap).toBeLessThanOrEqual(28);
    expect(new Set(layout.tops).size).toBe(1);

    const beforeHeight = await page.getByTestId('shop-by-category').boundingBox();
    await gallery.locator('a').first().hover();
    await page.waitForTimeout(400);
    const afterHeight = await page.getByTestId('shop-by-category').boundingBox();
    expect(afterHeight.height).toBeCloseTo(beforeHeight.height, 0);
  });

  test('mobile uses snap-scroll swipe gallery (~1.5-2 cards visible) without horizontal page overflow', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile-390', 'Mobile gallery check');
    await page.goto('/');
    const gallery = page.getByTestId('category-gallery');
    await gallery.scrollIntoViewIfNeeded();
    await expect(page.getByTestId('shop-by-category')).toHaveAttribute('data-revealed', 'true');

    expect(await hasHorizontalOverflow(page)).toBe(false);

    const metrics = await gallery.evaluate((el) => {
      const cards = [...el.children].map((n) => n.getBoundingClientRect());
      const vw = window.innerWidth;
      return {
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        card1Left: cards[0].left,
        card1Right: cards[0].right,
        card2Left: cards[1].left,
        card2Right: cards[1].right,
        vw,
      };
    });
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
    expect(metrics.card1Left).toBeGreaterThanOrEqual(0);
    expect(metrics.card2Left).toBeLessThan(metrics.vw); // Next card peeks as swipe affordance
    expect(metrics.card2Right).toBeGreaterThan(metrics.vw);

    // Swipe / scroll horizontally to end card cleanly
    await gallery.evaluate((el) => {
      el.scrollTo({ left: el.scrollWidth, behavior: 'instant' });
    });
    const scrolled = await gallery.evaluate((el) => el.scrollLeft);
    expect(scrolled).toBeGreaterThan(0);
  });

  test('no horizontal overflow across all Phase 04 responsive widths (320..1920)', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Sweep widths once per run');
    const widths = [320, 390, 480, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height: 900 } });
      const p = await ctx.newPage();
      await p.goto('/');
      await p.getByTestId('shop-by-category').scrollIntoViewIfNeeded();
      await p.waitForTimeout(250);
      expect(await hasHorizontalOverflow(p), `homepage overflow at ${width}px`).toBe(false);
      await p.goto('/design-system');
      await p.locator('#product-cards').scrollIntoViewIfNeeded();
      expect(await hasHorizontalOverflow(p), `design-system overflow at ${width}px`).toBe(false);
      await ctx.close();
    }
  });

  test('refined ProductCard & Quick View modal pass interactions and axe scans', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'ProductCard & Quick View verification');
    await page.goto('/design-system');
    const section = page.locator('#product-cards');
    await section.scrollIntoViewIfNeeded();

    const firstCard = section.locator('article').first();
    await expect(firstCard.getByText('Rings', { exact: true })).toBeVisible();
    await expect(firstCard.getByRole('heading', { name: 'Aurelia Solitaire Ring' })).toBeVisible();

    // Wishlist toggle accessible without affecting navigation link
    const wishBtn = firstCard.getByRole('button', {
      name: 'Add Aurelia Solitaire Ring to wishlist',
    });
    await wishBtn.click();
    await expect(
      firstCard.getByRole('button', { name: 'Remove Aurelia Solitaire Ring to wishlist' }),
    ).toHaveCount(0);
    await expect(
      firstCard.getByRole('button', { name: 'Remove Aurelia Solitaire Ring from wishlist' }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Open Quick View via keyboard focus / hover
    await firstCard.hover();
    const qvTrigger = firstCard.getByRole('button', { name: 'Quick view: Aurelia Solitaire Ring' });
    await expect(qvTrigger).toBeVisible();
    await qvTrigger.click();

    const dialog = page.getByRole('dialog', { name: 'Aurelia Solitaire Ring' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS('opacity', '1');
    await expect(dialog.getByText(/Sample price/i)).toBeVisible();
    await expect(dialog.getByRole('link', { name: /view product details/i })).toHaveAttribute(
      'href',
      '/products/demo-ring-01',
    );

    const { violations: modalViolations } = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(modalViolations).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('scrolled homepage and reduced motion pass axe-core with zero violations', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Run consolidated axe scan once');
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByTestId('shop-by-category').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('shop-by-category')).toHaveAttribute('data-revealed', 'true');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(violations).toEqual([]);
    await ctx.close();
  });
});
