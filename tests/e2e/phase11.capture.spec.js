/**
 * Phase 11 visual deliverables and interaction recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase11/ (git-ignored).
 */
import { renameSync, rmSync } from 'node:fs';

import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase11';

const LINES = [
  {
    productId: 'demo-ring-01',
    variantId: 'demo-ring-01--yellow-gold--12',
    options: { metal: 'yellow-gold', size: '12' },
    quantity: 2,
    addedAt: 1,
  },
  {
    productId: 'demo-earrings-01',
    variantId: 'demo-earrings-01--white-gold',
    options: { metal: 'white-gold' },
    quantity: 1,
    addedAt: 2,
  },
  {
    productId: 'demo-necklace-02',
    variantId: 'demo-necklace-02--yellow-gold--45-cm',
    options: {},
    quantity: 1,
    addedAt: 3,
  },
];
const WISHLIST = ['demo-earrings-01', 'demo-ring-01', 'demo-bracelet-01', 'demo-necklace-02'];

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 11 screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in desktop-1440.');
});

async function context(
  browser,
  baseURL,
  viewport,
  { lines = LINES, wishlist = WISHLIST, recordDir } = {},
) {
  const ctx = await browser.newContext({
    baseURL,
    viewport,
    ...(recordDir ? { recordVideo: { dir: recordDir, size: viewport } } : {}),
  });
  await ctx.addInitScript(
    ({ lines, wishlist }) => {
      window.sessionStorage.setItem('storefront:opening-seen', '1');
      if (window.sessionStorage.getItem('capture-seeded')) return;
      window.sessionStorage.setItem('capture-seeded', '1');
      window.localStorage.setItem('ayra:bag:v2', JSON.stringify({ version: 2, lines }));
      window.localStorage.setItem(
        'ayra:wishlist:v2',
        JSON.stringify({ version: 2, ids: wishlist }),
      );
    },
    { lines, wishlist },
  );
  return ctx;
}

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
}

async function shot(page, name, options = {}) {
  await page.screenshot({ path: `${OUT}/${name}.png`, ...options });
}

async function openDrawer(page) {
  await page.getByRole('button', { name: /^Bag/ }).filter({ visible: true }).click();
  await expect(page.getByRole('dialog', { name: 'Your Bag' })).toBeVisible();
  await page.waitForTimeout(700);
}

test('Phase 11 screenshots', async ({ browser, baseURL }) => {
  test.setTimeout(300_000);
  rmSync(OUT, { recursive: true, force: true });
  for (const [label, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['mobile', { width: 390, height: 844 }],
  ]) {
    const ctx = await context(browser, baseURL, viewport);
    const page = await ctx.newPage();
    await page.goto('/shop');
    await settle(page);
    await openDrawer(page);
    await shot(page, `${label}-01-bag-drawer`);
    await page.keyboard.press('Escape');
    await page.goto('/bag');
    await settle(page);
    await shot(page, `${label}-02-bag-page`, { fullPage: true });
    await page.goto('/wishlist');
    await settle(page);
    await shot(page, `${label}-03-wishlist`, { fullPage: true });
    await ctx.close();

    const empty = await context(browser, baseURL, viewport, { lines: [], wishlist: [] });
    const emptyPage = await empty.newPage();
    await emptyPage.goto('/bag');
    await settle(emptyPage);
    await shot(emptyPage, `${label}-04-empty-bag`);
    await emptyPage.goto('/wishlist');
    await settle(emptyPage);
    await shot(emptyPage, `${label}-05-empty-wishlist`);
    await emptyPage.goto('/');
    await settle(emptyPage);
    await openDrawer(emptyPage);
    await shot(emptyPage, `${label}-06-empty-drawer`);
    await empty.close();
  }
});

test('Phase 11 interaction recordings', async ({ browser, baseURL }) => {
  test.setTimeout(300_000);
  for (const [name, viewport] of [
    ['desktop-interaction', { width: 1440, height: 900 }],
    ['mobile-interaction', { width: 390, height: 844 }],
  ]) {
    const dir = `${OUT}/video-tmp-${name}`;
    const ctx = await context(browser, baseURL, viewport, { lines: [], recordDir: dir });
    const page = await ctx.newPage();
    await page.goto('/products/demo-earrings-01');
    await settle(page);
    await page.getByTestId('add-to-bag').click();
    await page.waitForTimeout(900);
    await page.getByTestId('view-bag').click();
    const drawer = page.getByRole('dialog', { name: 'Your Bag' });
    await expect(drawer).toBeVisible();
    await page.waitForTimeout(900);
    await drawer.getByRole('button', { name: /^Increase quantity/ }).click();
    await page.waitForTimeout(800);
    await drawer.getByRole('link', { name: 'View Shopping Bag' }).click();
    await settle(page);
    await page.getByRole('button', { name: /^Move to Wishlist/ }).click();
    await page.waitForTimeout(900);
    await page.goto('/wishlist');
    await settle(page);
    await page.getByRole('button', { name: /^Add to Bag: Lumière/ }).click();
    await page.waitForTimeout(1200);
    const video = page.video();
    await ctx.close();
    renameSync(await video.path(), `${OUT}/${name}.webm`);
    rmSync(dir, { recursive: true, force: true });
  }
});
