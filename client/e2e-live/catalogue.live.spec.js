/* global fetch, URL -- Node test runner */
import process from 'node:process';

import { expect, test as base } from '@playwright/test';

import { serveSyntheticMedia } from './syntheticMedia.js';

/**
 * Phase 19B LIVE catalogue tests: the production build (vite preview, live catalogue source)
 * talks through its proxy to the real Phase 16 API and the harness's disposable MongoDB holding
 * the synthetic catalogue (`catalogueSeed.mjs`). No API mocks; the only interception is the
 * synthetic media origin (image bytes) and, where named, a deliberate outage.
 */
const CONTROL = `http://127.0.0.1:${process.env.AYRA_LIVE_CONTROL_PORT}`;
const ILLUSTRATIVE_NAMES = /Aurelia|Celeste|Lumière|Solenne|Riviera|Onda|Verona|demo-/;

const test = base.extend({
  apiCalls: [
    async ({ page }, use) => {
      await serveSyntheticMedia(page.context());
      const calls = [];
      page.on('request', (request) => {
        const url = new URL(request.url());
        if (url.pathname.startsWith('/api/v1/')) calls.push(url);
      });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        // Deliberate outages and 404 lookups surface as Chrome "Failed to load resource" lines.
        if (
          /Failed to load resource: the server responded with a status of (404|503)/.test(
            message.text(),
          )
        ) {
          return;
        }
        if (/net::ERR_FAILED/.test(message.text())) return;
        errors.push(message.text());
      });
      await use(calls);
      expect(errors).toEqual([]);
      for (const url of calls) expect(url.pathname).not.toMatch(/\/admin\//);
    },
    { auto: true },
  ],
});

async function control(path) {
  const response = await fetch(`${CONTROL}${path}`, { method: 'POST' });
  expect(response.ok).toBe(true);
}

const resultCount = (page) => page.getByTestId('listing-result-count');
const cardTitles = (page) =>
  page.getByTestId('product-listing-page').locator('article h3 a, article h2 a');

async function openFilters(page, isMobile) {
  if (isMobile) {
    await page.getByTestId('filter-toggle-button').click();
    return page.getByTestId('mobile-filter-drawer');
  }
  return page.getByTestId('filter-sidebar');
}

test('category listing: server-side page of 12, exact total, Load More appends the rest', async ({
  page,
  apiCalls,
}) => {
  await page.goto('/shop/rings');
  await expect(resultCount(page)).toHaveText('Showing 12 of 14 pieces');
  await expect(cardTitles(page)).toHaveCount(12);
  await expect(page.locator('body')).not.toContainText(ILLUSTRATIVE_NAMES);
  const first = apiCalls.find((url) => url.pathname === '/api/v1/products');
  expect(first.searchParams.get('categoryScope')).toBe('rings');
  expect(first.searchParams.get('pageSize')).toBe('12');

  await page.getByRole('button', { name: 'Discover More' }).click();
  await expect(resultCount(page)).toHaveText('14 pieces');
  await expect(cardTitles(page)).toHaveCount(14);
  await expect(page).toHaveURL(/page=2/);
  const titles = await cardTitles(page).allTextContents();
  expect(new Set(titles).size).toBe(14);
  await expect(page.getByRole('button', { name: 'Discover More' })).toHaveCount(0);

  // A restored deep link loads both pages in one request.
  await page.reload();
  await expect(cardTitles(page)).toHaveCount(14);
});

test('filters: OR within a group, AND across groups, exact counts, URL state, clear', async ({
  page,
  viewport,
}) => {
  // The live-mobile project is a narrow Desktop Chrome viewport, so go by width, not isMobile.
  const isMobile = viewport.width < 1024;
  await page.goto('/shop/rings');
  await expect(resultCount(page)).toHaveText('Showing 12 of 14 pieces');

  let panel = await openFilters(page, isMobile);
  await panel.getByRole('checkbox', { name: /^Silver\s/ }).click();
  await expect(panel.getByRole('checkbox', { name: /^Silver\s/ })).toBeChecked();
  if (isMobile) {
    // Draft-and-apply: the count is the API's exact total for the draft.
    await expect(panel.getByRole('button', { name: /^Show 14 pieces$/ })).toBeVisible();
    await panel.getByRole('button', { name: /^Show \d+ pieces?$/ }).click();
  }
  await expect(page).toHaveURL(/metal=silver/);
  await expect(resultCount(page)).toHaveText('Showing 12 of 14 pieces');

  panel = await openFilters(page, isMobile);
  // The drawer opens only its first two groups; Availability starts collapsed, as for a customer.
  const availability = panel.getByRole('button', { name: 'Availability' });
  if ((await availability.getAttribute('aria-expanded')) === 'false') await availability.click();
  await panel.getByRole('checkbox', { name: /^Currently Unavailable\s/ }).click();
  if (isMobile) await panel.getByRole('button', { name: /^Show \d+ pieces?$/ }).click();
  // Silver AND out of stock: only ring 05 (every variant sold out).
  await expect(resultCount(page)).toHaveText('1 piece');
  await expect(cardTitles(page)).toHaveText(['Synthetic Ring 05']);
  await expect(page).toHaveURL(/avail=unavailable/);

  await page.getByRole('button', { name: /clear/i }).first().click();
  await expect(resultCount(page)).toHaveText('Showing 12 of 14 pieces');
  await expect(page).not.toHaveURL(/metal=|avail=/);
});

test('subcategory scope, price range and sort come from the API', async ({ page }) => {
  await page.goto('/shop/rings/bands');
  await expect(resultCount(page)).toHaveText('7 pieces');

  await page.goto('/shop/rings?sort=price-desc');
  await expect(cardTitles(page).first()).toHaveText('Synthetic Ring 14');

  await page.goto('/shop?minPrice=1000&maxPrice=1500');
  // ₹1,000–₹1,500 inclusive: earrings 02–08 (₹1,000–₹1,300) and necklaces 01–03
  // (₹1,300–₹1,500); rings start at ₹1,600.
  await expect(resultCount(page)).toHaveText('10 pieces');
  for (const title of await cardTitles(page).allTextContents()) {
    expect(title).toMatch(/Synthetic (Earrings|Necklace)/);
  }
});

test('honest empty state and backend failure with retry (no fallback pieces)', async ({ page }) => {
  await page.goto('/shop/rings?metal=platinum');
  await expect(page.getByTestId('catalogue-empty-state')).toContainText('No pieces found.');
  await expect(page.locator('body')).not.toContainText(ILLUSTRATIVE_NAMES);

  await page.route('**/api/v1/products?**', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        success: false,
        error: { code: 'SERVICE_UNAVAILABLE', message: 'x' },
      }),
    }),
  );
  await page.goto('/shop/earrings');
  await expect(page.getByTestId('catalogue-empty-state')).toContainText('Unable to load pieces.');
  await expect(page.locator('body')).not.toContainText(ILLUSTRATIVE_NAMES);
  await page.unroute('**/api/v1/products?**');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(resultCount(page)).toHaveText('8 pieces');
});

test('search page and header overlay use the API relevance search', async ({ page, apiCalls }) => {
  await page.goto('/search?q=necklace');
  await expect(resultCount(page)).toHaveText('4 pieces');

  await page.goto('/shop/earrings');
  await expect(resultCount(page)).toHaveText('8 pieces');
  apiCalls.length = 0;
  await page
    .getByRole('button', { name: /search/i })
    .first()
    .click();
  const input = page.getByRole('searchbox');
  await input.pressSequentially('neck', { delay: 40 });
  await expect(page.getByTestId('search-results')).toContainText('Synthetic Necklace 01');
  await expect(page.getByTestId('search-results')).toContainText('View all 4 matching pieces');
  const searches = apiCalls.filter((url) => url.pathname === '/api/v1/search');
  expect(searches.map((url) => url.searchParams.get('q'))).toEqual(['neck']);
  await input.press('Enter');
  await expect(page).toHaveURL(/\/search\?q=neck/);
  await expect(resultCount(page)).toHaveText('4 pieces');
});

test('product page: real combinations, sold-out variants, deep links, catalogue price', async ({
  page,
}) => {
  await page.goto('/products/synthetic-ring-03');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synthetic Ring 03');
  const options = page.getByTestId('variant-selector');
  await options.getByText('Silver', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Silver', exact: true })).toBeChecked();
  // Silver / 7 was never created: it is not offered.
  await expect(page.getByRole('radio', { name: '7 (unavailable)' })).toBeDisabled();
  await expect(page.locator('body')).not.toContainText('Illustrative specification');
  // Live prices are the catalogue's: the development-only illustrative note never appears.
  await expect(page.locator('body')).not.toContainText(/Illustrative price/i);

  await page.goto('/products/synthetic-ring-07?variant=synthetic-ring-07-gold-6');
  await expect(page.getByRole('radio', { name: 'Gold', exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: '6', exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: '7 (unavailable)' })).toBeDisabled();
  await expect(page.getByTestId('product-price')).toContainText('₹2,200');

  await page.getByTestId('add-to-bag').click();
  await expect(page.getByTestId('bag-confirmation')).toContainText('Synthetic Ring 07');

  await page.goto('/bag');
  await expect(page.getByTestId('bag-line')).toHaveCount(1);
  await expect(page.getByTestId('bag-line-total')).toContainText('₹2,200');
  await expect(page.getByTestId('bag-summary')).toContainText('Current catalogue prices.');
});

test('missing, draft and demonstration products are not found; verified specs only', async ({
  page,
}) => {
  for (const slug of ['synthetic-missing', 'synthetic-draft-ring', 'synthetic-demo-ring']) {
    await page.goto(`/products/${slug}`);
    await expect(page.getByTestId('product-not-found')).toBeVisible();
    // index.html already noindexes the whole preview; the page adds its own for launch.
    await expect(page.locator('meta[name="robots"]').last()).toHaveAttribute('content', 'noindex');
  }

  await page.goto('/products/synthetic-necklace-01');
  await expect(page.locator('body')).toContainText('brass');
  await page.getByTestId('variant-selector').getByText('45 cm', { exact: true }).click();
  await expect(page.getByTestId('product-price')).toContainText('₹1,350');

  await page.goto('/products/synthetic-necklace-02');
  await expect(page.locator('body')).not.toContainText(/brass|Illustrative specification/);
  await expect(page.locator('body')).toContainText('will be published soon');
});

test('missing media shows a labelled placeholder, never a broken image', async ({ page }) => {
  await page.goto('/products/synthetic-earrings-04');
  await expect(
    page.getByRole('img', { name: /Photography of Synthetic Earrings 04/ }),
  ).toBeVisible();
  await expect(page.locator('img[src*="unapproved-media"]')).toHaveCount(0);
});

test('homepage shelves: API new arrivals and the editorial ranking in order', async ({ page }) => {
  await page.goto('/');
  const arrivals = page.getByTestId('new-arrivals-track');
  await expect(arrivals.locator('article')).toHaveCount(6);
  await expect(arrivals).not.toContainText(ILLUSTRATIVE_NAMES);
  const editorial = page.getByTestId('bestsellers-products');
  await expect(editorial.locator('article h3')).toHaveText([
    'Synthetic Ring 02',
    'Synthetic Earrings 01',
  ]);
  await expect(page.getByTestId('bestsellers')).not.toContainText('The Most Loved');
  await expect(page.getByTestId('bestsellers')).toContainText('The Editor’s Edit');
});

test('curated bestsellers list ranked pieces only, in rank order, with no popularity claim', async ({
  page,
}) => {
  await page.goto('/bestsellers');
  // The seed ranks exactly two products; every other product is unranked and must not appear.
  await expect(page.locator('main article h2')).toHaveText([
    'Synthetic Ring 02',
    'Synthetic Earrings 01',
  ]);
  await expect(page.locator('main')).not.toContainText('Most Loved');
  await expect(page.locator('main')).not.toContainText('demonstration pieces');
});

test('bag keeps lines through outages and marks confirmed removals; stock changes apply', async ({
  page,
}) => {
  await page.goto('/products/synthetic-ring-09?variant=synthetic-ring-09-gold-6');
  await page.getByTestId('add-to-bag').click();
  await expect(page.getByTestId('bag-confirmation')).toBeVisible();

  // Outage: the piece cannot be checked, but the line is kept and nothing is concluded.
  await page.route('**/api/v1/products/**', (route) => route.abort('failed'));
  await page.goto('/bag');
  await expect(page.getByTestId('bag-line')).toHaveCount(1);
  await expect(page.getByTestId('bag-unverified-note')).toBeVisible();
  await page.unroute('**/api/v1/products/**');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('bag-line-total')).toBeVisible();

  try {
    await control('/catalogue/stock?variant=synthetic-ring-09-gold-6&stock=0');
    await page.reload();
    await expect(page.getByTestId('bag-line-note')).toContainText('Currently unavailable');

    await control('/catalogue/status?slug=synthetic-ring-09&status=archived');
    await page.reload();
    await expect(page.getByTestId('bag-line-note')).toContainText(
      'no longer part of the collection',
    );
    await expect(page.getByTestId('bag-line')).toHaveCount(1);

    await page.goto('/products/synthetic-ring-09');
    await expect(page.getByTestId('product-not-found')).toBeVisible();
  } finally {
    await control('/catalogue/status?slug=synthetic-ring-09&status=active');
    await control('/catalogue/stock?variant=synthetic-ring-09-gold-6&stock=5');
  }
});

test('wishlist resolves saved pieces from the live catalogue', async ({ page }) => {
  await page.goto('/products/synthetic-necklace-03');
  await page.getByTestId('pdp-wishlist').click();
  await page.goto('/wishlist');
  await expect(page.getByTestId('wishlist-grid').locator('article h2')).toHaveText([
    'Synthetic Necklace 03',
  ]);
  await expect(page.getByTestId('wishlist-select')).toBeVisible();
});
