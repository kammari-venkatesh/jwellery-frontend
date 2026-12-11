import AxeBuilder from '@axe-core/playwright';

import { expect, hasHorizontalOverflow, test } from './fixtures.js';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function newCleanContextPage(browser, baseURL, viewport) {
  const ctx = await browser.newContext({ baseURL, viewport });
  await ctx.addInitScript(() => {
    try {
      window.sessionStorage.setItem('storefront:opening-seen', '1');
    } catch {
      // ignore storage errors
    }
  });
  const p = await ctx.newPage();
  return { ctx, p };
}

test.describe('Phase 09 — Product Discovery, Filtering, Sorting & Search', () => {
  test('All Jewellery pagination (Load More) preserves items and scroll position', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Desktop pagination workflow');
    await page.goto('/shop');
    await expect(page.getByTestId('product-listing-page')).toBeVisible();
    await expect(page.getByTestId('listing-result-count')).toHaveText('Showing 12 of 24 pieces');
    await expect(page.getByTestId('listing-grid').locator('> li')).toHaveCount(12);

    const loadMore = page.getByTestId('load-more-pagination');
    await loadMore.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await loadMore.getByRole('button', { name: 'Discover More' }).click();

    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId('listing-grid').locator('> li')).toHaveCount(24);
    await expect(page.getByTestId('listing-result-count')).toHaveText('24 pieces');
    await expect(loadMore.getByRole('button', { name: 'Discover More' })).toHaveCount(0);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(scrollBefore - 40);
  });

  test('desktop filter OR/AND logic, numeric sort, active chip removal, refresh & back/forward navigation', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Desktop filter & URL state workflow');
    await page.goto('/shop');
    const sidebar = page.getByTestId('filter-sidebar');
    await expect(sidebar).toBeVisible();

    // Select Rings + Yellow Gold, then apply Price Low -> High
    await sidebar.getByRole('checkbox', { name: /^Rings\s/i }).click();
    await sidebar.getByRole('checkbox', { name: /^Yellow Gold\s/i }).click();
    await expect(page).toHaveURL(/category=rings/);
    await expect(page).toHaveURL(/metal=yellow-gold/);
    await expect(page.getByTestId('active-filter-badge')).toHaveText('2');

    // Add Rose Gold inside same group (OR within Metal)
    await sidebar.getByRole('checkbox', { name: /^Rose Gold\s/i }).click();
    await expect(page).toHaveURL(/metal=yellow-gold%2Crose-gold/);

    // Sort Low -> High numerically
    await page.getByLabel('Sort by').selectOption('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/);

    // The URL commits before the router's transition re-renders the grid, so read the prices
    // once the grid has caught up (same assertion: more than one price, ascending numerically).
    const gridPrices = async () =>
      (
        await page
          .getByTestId('listing-grid')
          .locator('p')
          .filter({ hasText: /^₹/ })
          .allTextContents()
      ).map((t) => Number(t.replace(/[^\d]/g, '')));
    await expect
      .poll(async () => {
        const nums = await gridPrices();
        return nums.length > 1 && nums.every((n, i) => i === 0 || n >= nums[i - 1]);
      })
      .toBe(true);

    // Reload persistence
    await page.reload();
    await expect(page.getByTestId('active-filters')).toBeVisible();
    await expect(page.getByLabel('Sort by')).toHaveValue('price-asc');

    // Remove individual filter chip
    await page.getByRole('button', { name: 'Remove filter: Rose Gold' }).click();
    await expect(page).not.toHaveURL(/rose-gold/);

    // Back / Forward browser history
    await page.goBack();
    await expect(page).toHaveURL(/rose-gold/);
    await page.goForward();
    await expect(page).not.toHaveURL(/rose-gold/);

    // Clear all
    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.getByTestId('active-filters')).toHaveCount(0);
    await expect(page.getByTestId('listing-result-count')).toHaveText('Showing 12 of 24 pieces');

    // Invalid URL params degrade cleanly
    await page.goto('/shop?category=hacked&sort=bogus&minPrice=abc');
    await expect(page.getByTestId('listing-result-count')).toHaveText('Showing 12 of 24 pieces');
  });

  test('empty-state and no-search-results recovery actions work cleanly', async ({ page }) => {
    await page.goto('/search?q=nonexistent-emerald-tiara-99');
    await expect(page.getByTestId('catalogue-empty-state')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /No pieces match/i })).toBeVisible();
    await page.getByRole('link', { name: 'Explore All Jewellery' }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await expect(page.getByTestId('listing-grid').locator('> li').first()).toBeVisible();
  });

  test('SearchOverlay submission navigates to /search?q=..., filters results, and shares wishlist with HomePage', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== 'desktop-1440',
      'Header Search -> /search -> Wishlist workflow',
    );
    await page.goto('/');

    // Wishlist first item on HomePage New Arrivals
    const homeCardHeart = page
      .getByTestId('new-arrivals')
      .getByRole('button', { name: /Add Aurelia Solitaire Ring to wishlist/i });
    await homeCardHeart.click();
    await expect(
      page
        .getByTestId('new-arrivals')
        .getByRole('button', { name: /Remove Aurelia Solitaire Ring from wishlist/i }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Open header SearchOverlay, type query and press Enter
    await page
      .getByRole('button', { name: 'Search', exact: true })
      .filter({ visible: true })
      .click();
    const searchInput = page.getByRole('dialog', { name: 'Search' }).getByRole('searchbox');
    await searchInput.fill('diamond ring');
    await searchInput.press('Enter');

    await expect(page).toHaveURL(/\/search\?q=diamond\+ring/);
    await expect(page.getByRole('heading', { level: 1, name: /diamond ring/i })).toBeVisible();

    // Wishlist state persists on matching card inside /search!
    await expect(
      page
        .getByTestId('listing-grid')
        .getByRole('button', { name: /Remove Aurelia Solitaire Ring from wishlist/i }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Quick View opens right item on listing page
    await page
      .getByTestId('listing-grid')
      .getByRole('button', { name: /Quick view: Aurelia Solitaire Ring/i })
      .click();
    const quickView = page.getByTestId('quick-view');
    await expect(quickView).toBeVisible();
    await quickView.getByRole('button', { name: 'Close' }).first().click();
    await expect(quickView).toHaveCount(0);
  });

  test('mobile filter drawer supports draft selections, cancel preserves state, apply commits URL', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Mobile drawer draft/commit check');

    const { ctx, p } = await newCleanContextPage(browser, baseURL, { width: 390, height: 844 });
    await p.goto('/shop/rings');

    await p.getByTestId('filter-toggle-button').click();
    const drawer = p.getByTestId('mobile-filter-drawer');
    await expect(drawer).toBeVisible();

    // Draft select Yellow Gold, then close WITHOUT confirming
    await drawer.getByRole('checkbox', { name: /^Yellow Gold\s/i }).click();
    await expect(drawer.getByRole('button', { name: /Show 4 pieces/i })).toBeVisible();
    await p.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await expect(p).not.toHaveURL(/yellow-gold/);

    // Open again, select Yellow Gold, and confirm
    await p.getByTestId('filter-toggle-button').click();
    await drawer.getByRole('checkbox', { name: /^Yellow Gold\s/i }).click();
    await drawer.getByRole('button', { name: /Show 4 pieces/i }).click();
    await expect(drawer).toHaveCount(0);
    await expect(p).toHaveURL(/metal=yellow-gold/);
    await expect(p.getByTestId('active-filters')).toBeVisible();

    await ctx.close();
  });

  test('responsive layout zero overflow across all 10 widths and axe WCAG 2.2 AA compliance', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Full responsive + axe audit');
    test.setTimeout(120_000);

    for (const width of [320, 375, 390, 430, 480, 768, 1024, 1280, 1440, 1920]) {
      const { ctx, p } = await newCleanContextPage(browser, baseURL, { width, height: 900 });
      await p.goto('/shop/rings');
      await expect(p.getByTestId('product-listing-page')).toBeVisible();
      expect(await hasHorizontalOverflow(p), `overflow on /shop/rings at ${width}px`).toBe(false);

      if (width === 1440 || width === 390 || width === 320) {
        const res = await new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze();
        expect(res.violations, `axe on /shop/rings at ${width}px`).toEqual([]);
      }

      if (width === 390) {
        await p.getByTestId('filter-toggle-button').click();
        await expect(p.getByTestId('mobile-filter-drawer')).toBeVisible();
        const drawerRes = await new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze();
        expect(drawerRes.violations, 'axe mobile filter drawer').toEqual([]);
        await p.keyboard.press('Escape');
      }

      await ctx.close();
    }

    // Desktop /search axe & empty-state axe
    {
      const { ctx, p } = await newCleanContextPage(browser, baseURL, { width: 1440, height: 900 });
      await p.goto('/search?q=diamond+ring');
      await expect(p.getByTestId('listing-grid')).toBeVisible();
      const sRes = await new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze();
      expect(sRes.violations, 'axe on /search?q=diamond+ring').toEqual([]);

      await p.goto('/search?q=nonexistent-999');
      await expect(p.getByTestId('catalogue-empty-state')).toBeVisible();
      const eRes = await new AxeBuilder({ page: p }).withTags(WCAG_TAGS).analyze();
      expect(eRes.violations, 'axe on no-results').toEqual([]);
      await ctx.close();
    }
  });
});
