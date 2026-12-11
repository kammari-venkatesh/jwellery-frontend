import AxeBuilder from '@axe-core/playwright';

import { expect, hasHorizontalOverflow, test } from './fixtures.js';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const RING = '/products/demo-ring-01';

const desktopOnly = (info, why) => test.skip(info.project.name !== 'desktop-1440', why);
const mobileOnly = (info, why) => test.skip(info.project.name !== 'mobile-390', why);

async function openProduct(page, path = RING) {
  await page.goto(path);
  await expect(page.getByTestId('product-detail-page')).toBeVisible();
}

test.describe('Phase 10 — product detail page', () => {
  test('product cards on a listing open the matching product page; back returns', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Navigation flow checked once');
    await page.goto('/shop/rings');
    const card = page.getByRole('link', { name: 'Aurelia Solitaire Ring', exact: true });
    await card.click();
    await expect(page).toHaveURL(RING);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Aurelia Solitaire Ring' }),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/shop/rings');
    await expect(page.getByTestId('product-listing-page')).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aurelia Solitaire Ring');
  });

  test('search results and Quick View lead to the product page', async ({ page }, info) => {
    desktopOnly(info, 'Navigation flow checked once');
    await page.goto('/');
    await page
      .getByRole('button', { name: 'Search', exact: true })
      .filter({ visible: true })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog.getByRole('searchbox').fill('lumiere');
    await dialog.getByRole('link', { name: /Lumière Drop Earrings/ }).click();
    // A complete default selection (metal only) writes its variant id with `replace`.
    await expect(page).toHaveURL(
      /\/products\/demo-earrings-01(\?variant=demo-earrings-01--[a-z-]+)?$/,
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lumière Drop Earrings');
    // In-app navigation lands at the top of the product page.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.goto('/shop/rings');
    const firstCard = page.getByTestId('listing-grid').locator('article').first();
    await firstCard.hover();
    await firstCard.getByRole('button', { name: /Quick view/ }).click();
    const quick = page.getByRole('dialog');
    await quick.getByRole('link', { name: /view product details/i }).click();
    await expect(page).toHaveURL(/\/products\/demo-ring-/);
    await expect(page.getByTestId('product-detail-page')).toBeVisible();
  });

  test('direct URL with a variant deep link survives refresh', async ({ page }) => {
    await openProduct(page, `${RING}?variant=demo-ring-01--rose-gold--12`);
    await expect(page.getByTestId('metal-selected')).toHaveText('Rose Gold');
    await expect(page.getByTestId('size-selected')).toHaveText('12');
    await page.reload();
    await expect(page.getByTestId('size-selected')).toHaveText('12');
    await expect(page).toHaveURL(/variant=demo-ring-01--rose-gold--12/);
  });

  test('invalid variant links are dropped and unknown products show recovery', async ({ page }) => {
    await openProduct(page, `${RING}?variant=not-real`);
    await expect(page).toHaveURL(RING);
    await expect(page.getByTestId('metal-selected')).toHaveText('Yellow Gold');

    await page.goto('/products/not-a-real-piece');
    await expect(page.getByTestId('product-not-found')).toBeVisible();
    await expect(page).toHaveURL('/products/not-a-real-piece');
    await page.getByRole('link', { name: 'Browse all jewellery' }).click();
    await expect(page).toHaveURL('/shop');

    await page.goto('/products/demo-ring-01/extra');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });

  test('gallery thumbnails, arrows and keyboard move between real images', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Thumbnail rail is a desktop/tablet control');
    await openProduct(page);
    const thumbs = page.getByTestId('gallery-thumbnails').getByRole('button');
    await expect(thumbs).toHaveCount(2);
    await expect(thumbs.first()).toHaveAttribute('aria-current', 'true');
    await thumbs.nth(1).click();
    await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('ArrowUp');
    await expect(thumbs.first()).toHaveAttribute('aria-current', 'true');
    await expect(thumbs.first()).toBeFocused();
    await page.getByRole('button', { name: 'Next image' }).click();
    await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true');
    const track = page.getByTestId('gallery-track');
    await expect
      .poll(() => track.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth)))
      .toBe(1);
    // Single-image products have no thumbnails or arrows.
    await openProduct(page, '/products/demo-bracelet-01');
    await expect(page.getByTestId('gallery-thumbnails')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Next image' })).toHaveCount(0);
  });

  test('fullscreen viewer: open, keyboard, focus trap and restore, Escape', async ({ page }) => {
    await openProduct(page);
    const opener = page.getByRole('button', { name: /Open image 1 of 2 in full screen/ });
    await opener.click();
    const viewer = page.getByTestId('image-viewer').getByRole('dialog');
    await expect(viewer).toBeVisible();
    await expect(viewer).toHaveCSS('opacity', '1');
    await expect(viewer.getByText('Image 1 of 2')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(viewer.getByText('Image 2 of 2')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(violations).toEqual([]);
    // Background cannot scroll; focus stays inside.
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('Tab');
    expect(await viewer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('image-viewer')).toHaveCount(0);
    await expect(opener).toBeFocused();
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });

  test('metal and size selection update price, availability and URL', async ({ page }) => {
    await openProduct(page);
    const price = page.getByTestId('product-price');
    await expect(price).toHaveText('₹1,85,000');
    await page.getByTestId('metal-options').getByText('White Gold', { exact: true }).click();
    await expect(page.getByTestId('metal-selected')).toHaveText('White Gold');
    await expect(price).toHaveText('₹1,89,000');
    await expect(page.getByTestId('gallery-note')).toContainText('Shown in Yellow Gold');
    await expect(page.getByRole('radio', { name: '10 (unavailable)' })).toBeDisabled();
    await page.getByTestId('size-options').getByText('14', { exact: true }).click();
    await expect(page).toHaveURL(/variant=demo-ring-01--white-gold--14/);
    await expect(page.getByTestId('availability')).toHaveText('Available to order');
    await expect(page.getByTestId('variant-sku')).toHaveText('AYR-R01-WG-14');

    // Unavailable combination: never substituted, purchase disabled.
    await page.getByTestId('size-options').getByText('18', { exact: true }).click();
    await page.getByTestId('metal-options').getByText('Rose Gold', { exact: true }).click();
    await expect(page.getByTestId('add-to-bag')).toBeDisabled();
    await expect(page.getByTestId('size-selected')).toHaveText('18');
  });

  test('Add to Bag validates the size, adds, updates the header count, persists', async ({
    page,
  }) => {
    await openProduct(page);
    const add = page.getByTestId('add-to-bag');
    await add.click();
    const error = page.getByRole('alert').filter({ hasText: 'Select a ring size' });
    await expect(error).toBeVisible();
    await expect(page.locator('input[type="radio"][name$="-size"]').first()).toBeFocused();
    await expect(page.getByTestId('bag-confirmation')).toHaveCount(0);

    await page.getByTestId('size-options').getByText('12', { exact: true }).click();
    await expect(error).toHaveCount(0);
    await add.click();
    await expect(page.getByTestId('bag-confirmation')).toContainText(
      'Added to your bag: Aurelia Solitaire Ring (Yellow Gold · Ring size 12)',
    );
    const bagLink = page.getByRole('button', { name: 'Bag, 1 items' }).filter({ visible: true });
    await expect(bagLink).toBeVisible();
    await add.click();
    await expect(page.getByTestId('bag-confirmation')).toContainText('Quantity is now 2');
    await page.getByTestId('size-options').getByText('13', { exact: true }).click();
    await add.click();
    await expect(
      page.getByRole('button', { name: 'Bag, 3 items' }).filter({ visible: true }),
    ).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('ayra:bag:v2')).lines);
    expect(stored.map((line) => [line.variantId, line.quantity])).toEqual([
      ['demo-ring-01--yellow-gold--12', 2],
      ['demo-ring-01--yellow-gold--13', 1],
    ]);
    await page.goto('/');
    await expect(
      page.getByRole('button', { name: 'Bag, 3 items' }).filter({ visible: true }),
    ).toBeVisible();
  });

  test('unavailable products cannot be added', async ({ page }) => {
    await openProduct(page, '/products/demo-necklace-06');
    await expect(page.getByTestId('add-to-bag')).toBeDisabled();
    await expect(page.getByTestId('availability')).toHaveText(
      'This piece is currently unavailable.',
    );
  });

  test('wishlist is shared with listing cards and persists across refresh', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Shared state checked once');
    await openProduct(page);
    const save = page.getByTestId('pdp-wishlist');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByTestId('pdp-wishlist')).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/shop/rings');
    await expect(
      page.getByRole('button', { name: 'Remove Aurelia Solitaire Ring from wishlist' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('related and recently viewed pieces', async ({ page }) => {
    await openProduct(page, '/products/demo-ring-02');
    await expect(page.getByTestId('recently-viewed')).toHaveCount(0);
    await openProduct(page);
    const related = page.getByTestId('related-products');
    await expect(related.getByRole('heading', { name: 'Complete the Look.' })).toBeVisible();
    await expect(related.locator('article')).toHaveCount(4);
    await expect(related.getByRole('link', { name: 'Aurelia Solitaire Ring' })).toHaveCount(0);
    const recent = page.getByTestId('recently-viewed');
    await expect(recent.getByRole('link', { name: 'Solenne Bezel Signet Ring' })).toBeVisible();
    await expect(recent.locator('article')).toHaveCount(1);
  });

  test('mobile sticky purchase bar appears past the controls and validates size', async ({
    page,
  }, info) => {
    mobileOnly(info, 'Sticky bar exists below 1024px');
    await openProduct(page);
    const bar = page.getByTestId('mobile-purchase-bar');
    await expect(bar).toHaveAttribute('data-visible', 'false');
    await page.getByTestId('purchase-actions').evaluate((el) => {
      window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 200);
    });
    await expect(bar).toHaveAttribute('data-visible', 'true');
    await expect(bar.getByText('₹1,85,000')).toBeVisible();
    await bar.getByRole('button', { name: 'Add to Bag' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Select a ring size' })).toBeVisible();
    await expect(page.locator('input[type="radio"][name$="-size"]').first()).toBeFocused();
    await expect(bar).toHaveAttribute('data-visible', 'false');
    // Hidden over the footer.
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute('data-visible', 'false');
  });

  test('product page passes axe and has no horizontal overflow', async ({ page }) => {
    for (const path of [RING, '/products/demo-necklace-02', '/products/not-a-real-piece']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(violations, path).toEqual([]);
      expect(await hasHorizontalOverflow(page), path).toBe(false);
    }
    await openProduct(page);
    await page.getByRole('button', { name: 'Size guide' }).click();
    const guide = page.getByRole('dialog', { name: 'Size guide' });
    await expect(guide).toHaveCSS('opacity', '1');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(violations).toEqual([]);
  });

  test('responsive widths 320–1920: no overflow, broken images or layout shift', async ({
    browser,
    baseURL,
  }, info) => {
    desktopOnly(info, 'Viewport sweep runs once');
    test.setTimeout(120_000);
    for (const width of [320, 375, 390, 430, 480, 768, 1024, 1280, 1440, 1920]) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(RING);
      await expect(page.getByTestId('product-detail-page')).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await hasHorizontalOverflow(page), `${width}px overflow`).toBe(false);
      const broken = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="product-gallery"] img')]
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.src),
      );
      expect(broken, `${width}px broken images`).toEqual([]);
      expect(await page.evaluate(() => window.__cls), `${width}px CLS`).toBeLessThan(0.1);
      await ctx.close();
    }
  });
});
