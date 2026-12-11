/**
 * Phase 10 visual deliverables and interaction recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase10/ (git-ignored).
 */
import { renameSync, rmSync } from 'node:fs';

import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase10';
const RING = '/products/demo-ring-01';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 10 screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in desktop-1440.');
});

async function context(browser, baseURL, viewport, recordDir) {
  const ctx = await browser.newContext({
    baseURL,
    viewport,
    ...(recordDir ? { recordVideo: { dir: recordDir, size: viewport } } : {}),
  });
  await ctx.addInitScript(() => {
    try {
      window.sessionStorage.setItem('storefront:opening-seen', '1');
    } catch {
      // ignore
    }
  });
  return ctx;
}

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function open(page, path) {
  await page.goto(path);
  await expect(page.getByTestId('product-detail-page')).toBeVisible();
  await settle(page);
}

async function shot(page, name, options = {}) {
  await page.screenshot({ path: `${OUT}/${name}.png`, ...options });
}

test('Phase 10 desktop deliverables', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  rmSync(OUT, { recursive: true, force: true });
  const ctx = await context(browser, baseURL, { width: 1440, height: 900 });
  const page = await ctx.newPage();

  await open(page, '/products/demo-ring-02');
  await open(page, RING);
  await shot(page, '01-desktop-ring-1440');
  await shot(page, '01b-desktop-ring-1440-full', { fullPage: true });
  await open(page, '/products/demo-necklace-01');
  await shot(page, '02-desktop-necklace-1440');
  await open(page, '/products/demo-earrings-01');
  await shot(page, '03-desktop-earrings-1440');
  await open(page, '/products/demo-bracelet-02');
  await shot(page, '04-desktop-bracelet-1440');

  await open(page, RING);
  await page.getByTestId('gallery-thumbnails').getByRole('button').nth(1).click();
  await page.waitForTimeout(700);
  await shot(page, '05-gallery-second-image');

  await page.getByRole('button', { name: /Open image 2 of 2 in full screen/ }).click();
  await expect(page.getByTestId('image-viewer').getByRole('dialog')).toHaveCSS('opacity', '1');
  await shot(page, '06-fullscreen-viewer');
  await page.keyboard.press('Escape');

  await page.getByTestId('metal-options').getByText('Rose Gold', { exact: true }).click();
  await page.getByTestId('metal-options').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot(page, '07-metal-selection-rose');

  await page.getByTestId('size-options').getByText('16', { exact: true }).click();
  await page.waitForTimeout(300);
  await shot(page, '08-size-selection');

  await page.getByRole('button', { name: 'Size guide' }).click();
  await expect(page.getByRole('dialog', { name: 'Size guide' })).toHaveCSS('opacity', '1');
  await shot(page, '09-size-guide');
  await page.keyboard.press('Escape');

  await open(page, '/products/demo-bracelet-01');
  await shot(page, '10-unavailable-product');

  await open(page, RING);
  await page.getByTestId('add-to-bag').click();
  await page.waitForTimeout(500);
  await shot(page, '11-add-to-bag-validation');
  await page.getByTestId('size-options').getByText('12', { exact: true }).click();
  await page.getByTestId('add-to-bag').click();
  await expect(page.getByTestId('bag-confirmation')).toBeVisible();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId('bag-confirmation').scrollIntoViewIfNeeded();
  await shot(page, '12-add-to-bag-success');

  await page.getByTestId('related-products').scrollIntoViewIfNeeded();
  await settle(page);
  await page.getByTestId('related-products').screenshot({ path: `${OUT}/13-related-products.png` });
  await page.getByTestId('recently-viewed').scrollIntoViewIfNeeded();
  await settle(page);
  await page.getByTestId('recently-viewed').screenshot({ path: `${OUT}/14-recently-viewed.png` });

  await page.goto('/products/not-a-real-piece');
  await settle(page);
  await shot(page, '15-product-not-found');
  await ctx.close();
});

test('Phase 10 mobile deliverables', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  for (const width of [390, 320]) {
    const ctx = await context(browser, baseURL, { width, height: 844 });
    const page = await ctx.newPage();
    await open(page, RING);
    await shot(page, `20-mobile-pdp-${width}`);
    await shot(page, `20b-mobile-pdp-${width}-full`, { fullPage: true });
    if (width === 390) {
      const track = page.getByTestId('gallery-track');
      await track.evaluate((el) => el.scrollTo({ left: el.clientWidth }));
      await page.waitForTimeout(600);
      await shot(page, '21-mobile-gallery-swiped');
      await page.getByTestId('purchase-actions').evaluate((el) => {
        window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 300);
      });
      await expect(page.getByTestId('mobile-purchase-bar')).toHaveAttribute('data-visible', 'true');
      await page.waitForTimeout(500);
      await shot(page, '22-mobile-sticky-bar');
    }
    await ctx.close();
  }
});

test('Phase 10 interaction recordings', async ({ browser, baseURL }) => {
  test.setTimeout(360_000);
  for (const [name, viewport] of [
    ['desktop-interaction', { width: 1440, height: 900 }],
    ['mobile-interaction', { width: 390, height: 844 }],
  ]) {
    const dir = `${OUT}/video-tmp-${name}`;
    const ctx = await context(browser, baseURL, viewport, dir);
    const page = await ctx.newPage();
    await page.goto('/shop/rings');
    await settle(page);
    await page.getByRole('link', { name: 'Aurelia Solitaire Ring', exact: true }).click();
    await expect(page.getByTestId('product-detail-page')).toBeVisible();
    await settle(page);
    if (viewport.width >= 1024) {
      await page.getByTestId('gallery-thumbnails').getByRole('button').nth(1).click();
    } else {
      await page
        .getByTestId('gallery-track')
        .evaluate((el) => el.scrollTo({ left: el.clientWidth }));
    }
    await page.waitForTimeout(900);
    await page
      .getByRole('button', { name: /Open image 2 of 2 in full screen/ })
      .click({ timeout: 10_000 });
    await page.waitForTimeout(900);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    await page.getByTestId('metal-options').getByText('White Gold', { exact: true }).click();
    await page.waitForTimeout(600);
    await page.getByTestId('add-to-bag').click();
    await page.waitForTimeout(900);
    await page.getByTestId('size-options').getByText('14', { exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByTestId('add-to-bag').click();
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 1400);
    await page.waitForTimeout(1500);
    const video = page.video();
    await ctx.close();
    renameSync(await video.path(), `${OUT}/${name}.webm`);
    rmSync(dir, { recursive: true, force: true });
  }
});
