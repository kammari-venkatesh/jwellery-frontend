/* global document, window -- browser-evaluated callbacks */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { serveSyntheticMedia } from './syntheticMedia.js';

/**
 * Phase 19B LIVE responsive and accessibility checks on real catalogue data (no API mocks):
 * no horizontal overflow at ten widths, and axe (WCAG 2.2 AA tags) once loading has finished
 * and finite animations have settled. Widths are set explicitly, so one project runs them.
 */
const WIDTHS = [320, 375, 390, 430, 480, 768, 1024, 1280, 1440, 1920];
const AXE_WIDTHS = [390, 768, 1440];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa'];
const PAGES = [
  {
    path: '/shop/rings',
    ready: (page) => page.getByTestId('listing-result-count').getByText(/pieces/),
  },
  {
    path: '/search?q=synthetic',
    ready: (page) => page.getByTestId('listing-result-count').getByText(/pieces/),
  },
  { path: '/products/synthetic-ring-01', ready: (page) => page.getByRole('heading', { level: 1 }) },
  {
    path: '/products/synthetic-necklace-01',
    ready: (page) => page.getByRole('heading', { level: 1 }),
  },
  {
    path: '/products/synthetic-earrings-04',
    ready: (page) => page.getByRole('heading', { level: 1 }),
  },
  { path: '/products/synthetic-missing', ready: (page) => page.getByTestId('product-not-found') },
];

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'live-desktop', 'Widths are set explicitly; one run is enough.');
  await serveSyntheticMedia(page.context());
});

async function settle(page) {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => {})),
    ),
  );
}

const noOverflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('catalogue pages fit all ten widths without horizontal overflow', async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path, ready } of PAGES) {
      await page.goto(path);
      await expect(ready(page)).toBeVisible();
      expect(await noOverflow(page), `${path} at ${width}`).toBe(true);
    }
  }
});

test('catalogue pages pass axe once loaded (listing, search, product, not found)', async ({
  page,
}) => {
  test.setTimeout(180_000);
  for (const width of AXE_WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path, ready } of PAGES) {
      await page.goto(path);
      await expect(ready(page)).toBeVisible();
      await settle(page);
      const scan = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(scan.violations, `${path} at ${width}`).toEqual([]);
    }
  }
});

test('error, empty, drawer and search overlay states pass axe', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto('/shop/rings?metal=platinum');
  await expect(page.getByTestId('catalogue-empty-state')).toBeVisible();
  await settle(page);
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);

  await page.route('**/api/v1/products?**', (route) =>
    route.fulfill({
      status: 503,
      json: { success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'x' } },
    }),
  );
  await page.goto('/shop/necklaces');
  await expect(page.getByTestId('catalogue-empty-state')).toContainText('Unable to load');
  await settle(page);
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
  await page.unroute('**/api/v1/products?**');

  await page.goto('/shop/rings');
  await expect(page.getByTestId('listing-result-count')).toHaveText('Showing 12 of 14 pieces');
  await page.getByTestId('filter-toggle-button').click();
  const drawer = page.getByTestId('mobile-filter-drawer');
  await expect(drawer.getByRole('button', { name: 'Show 14 pieces' })).toBeVisible();
  await settle(page);
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('filter-toggle-button')).toBeFocused();

  await page
    .getByRole('button', { name: /search/i })
    .first()
    .click();
  await page.getByRole('searchbox').fill('ring');
  await expect(page.getByTestId('search-results')).toBeVisible();
  await settle(page);
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
});
