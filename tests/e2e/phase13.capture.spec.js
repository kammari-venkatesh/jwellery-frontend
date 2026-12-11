/**
 * Phase 13 visual deliverables and interaction recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase13/ (git-ignored).
 */
import { renameSync, rmSync } from 'node:fs';

import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase13';
const PAGES = [
  'story',
  'lookbook',
  'assistance',
  'faq',
  'shipping-info',
  'returns',
  'payment-info',
  'care',
  'size-guide',
  'privacy',
  'terms',
  'cookies',
  'accessibility',
];

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 13 screenshots.');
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
  await ctx.addInitScript(() => window.sessionStorage.setItem('storefront:opening-seen', '1'));
  return ctx;
}

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

test('Phase 13 screenshots', async ({ browser, baseURL }) => {
  test.setTimeout(300_000);
  rmSync(OUT, { recursive: true, force: true });
  for (const [label, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['mobile', { width: 390, height: 844 }],
  ]) {
    const ctx = await context(browser, baseURL, viewport);
    const page = await ctx.newPage();
    for (const [index, path] of PAGES.entries()) {
      await page.goto(`/${path}`);
      await expect(page.getByTestId('content-page')).toBeVisible();
      await settle(page);
      await page.screenshot({
        path: `${OUT}/${label}-${String(index + 1).padStart(2, '0')}-${path}.png`,
        fullPage: true,
      });
    }
    await page.goto('/no-such-page');
    await settle(page);
    await page.screenshot({ path: `${OUT}/${label}-14-not-found.png` });
    await ctx.close();
  }
});

test('Phase 13 interaction recordings', async ({ browser, baseURL }) => {
  test.setTimeout(300_000);
  for (const [name, viewport] of [
    ['desktop-interaction', { width: 1440, height: 900 }],
    ['mobile-interaction', { width: 390, height: 844 }],
  ]) {
    const dir = `${OUT}/video-tmp-${name}`;
    const ctx = await context(browser, baseURL, viewport, dir);
    const page = await ctx.newPage();
    await page.goto('/');
    await settle(page);
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    if (viewport.width < 768) {
      await page.getByRole('button', { name: 'Client Care' }).click();
      await page.waitForTimeout(400);
    }
    await page.getByRole('contentinfo').getByRole('link', { name: 'Personal Assistance' }).click();
    await settle(page);
    await page.getByRole('link', { name: 'Frequently asked questions' }).first().click();
    await settle(page);
    await page.getByRole('button', { name: 'Can I place an order?' }).click();
    await page.waitForTimeout(900);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(900);
    await page.goto('/privacy');
    await settle(page);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(1200);
    const video = page.video();
    await ctx.close();
    renameSync(await video.path(), `${OUT}/${name}.webm`);
    rmSync(dir, { recursive: true, force: true });
  }
});
