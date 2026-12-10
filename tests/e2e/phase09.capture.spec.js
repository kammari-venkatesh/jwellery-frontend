/**
 * Phase 09 visual deliverables and shopping interaction recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase09/ (git-ignored).
 */
import { rmSync } from 'node:fs';

import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase09';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 09 screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in desktop-1440.');
});

async function createCaptureContext(browser, options) {
  const ctx = await browser.newContext(options);
  await ctx.addInitScript(() => {
    try {
      window.sessionStorage.setItem('storefront:opening-seen', '1');
    } catch {
      // ignore
    }
  });
  return ctx;
}

test('Phase 09 desktop, tablet, and mobile visual deliverables', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);

  // Desktop 1440px captures
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 1440, height: 900 },
    });
    const page = await ctx.newPage();

    // 1. All jewellery + expanded sidebar
    await page.goto('/shop');
    await expect(page.getByTestId('listing-grid')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/03-desktop-expanded-sidebar-1440.png` });

    // Collapse sidebar for full 4-column All Jewellery overview
    await page.getByTestId('filter-toggle-button').click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/01-desktop-all-jewellery-1440.png` });

    // Load More state
    await page.getByTestId('load-more-pagination').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Discover More' }).click();
    await page.waitForTimeout(450);
    await page.getByTestId('load-more-pagination').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}/08-desktop-load-more-1440.png` });

    // Category Rings
    await page.goto('/shop/rings');
    await expect(page.getByTestId('listing-grid')).toBeVisible();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/02-desktop-category-rings-1440.png` });

    // Applied filters
    await page
      .getByTestId('filter-sidebar')
      .getByRole('checkbox', { name: /^Yellow Gold\s/i })
      .click();
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/04-desktop-applied-filters-1440.png` });

    // Quick View modal
    await page
      .getByTestId('listing-grid')
      .getByRole('button', { name: /Quick view: Aurelia Solitaire Ring/i })
      .click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/07-desktop-quick-view-1440.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Search results & empty state
    await page.goto('/search?q=diamond+ring');
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/05-desktop-search-results-1440.png` });

    await page.goto('/search?q=nonexistent-sapphire');
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/06-desktop-no-results-1440.png` });

    await ctx.close();
  }

  // Tablet 768px capture
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 768, height: 1024 },
    });
    const page = await ctx.newPage();
    await page.goto('/shop/rings');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/09-tablet-listing-768.png` });
    await ctx.close();
  }

  // Mobile 390px captures
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/shop/rings');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/10-mobile-listing-390.png` });

    // Mobile sorting
    await page.getByLabel('Sort by').selectOption('price-asc');
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/13-mobile-sorting-390.png` });

    // Mobile filter drawer open + apply
    await page.getByTestId('filter-toggle-button').click();
    await page.waitForTimeout(450);
    await page
      .getByTestId('mobile-filter-drawer')
      .getByRole('checkbox', { name: /^Yellow Gold\s/i })
      .click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/12-mobile-filter-drawer-390.png` });

    await page
      .getByTestId('mobile-filter-drawer')
      .getByRole('button', { name: /Show 4 pieces/i })
      .click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/14-mobile-applied-filters-390.png` });

    await ctx.close();
  }

  // Mobile 320px capture
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 320, height: 640 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/shop/rings');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/11-mobile-listing-320.png` });
    await ctx.close();
  }
});

test('Phase 09 desktop and mobile shopping interaction recordings', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(180_000);

  // Desktop shopping flow video
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: `${OUT}/video-desktop`, size: { width: 1440, height: 900 } },
    });
    const page = await ctx.newPage();
    const video = page.video();
    await page.goto('/shop');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);

    await page
      .getByTestId('filter-sidebar')
      .getByRole('checkbox', { name: /^Rings\s/i })
      .click();
    await page.waitForTimeout(550);
    await page.getByLabel('Sort by').selectOption('price-desc');
    await page.waitForTimeout(550);
    await page.getByRole('button', { name: 'Clear all' }).click();
    await page.waitForTimeout(550);

    await page
      .getByRole('button', { name: 'Search', exact: true })
      .filter({ visible: true })
      .click();
    const input = page.getByRole('dialog', { name: 'Search' }).getByRole('searchbox');
    await input.fill('necklace');
    await input.press('Enter');
    await page.waitForTimeout(900);

    await ctx.close();
    if (video) await video.saveAs(`${OUT}/phase09-desktop-shopping.webm`);
    rmSync(`${OUT}/video-desktop`, { recursive: true, force: true });
  }

  // Mobile shopping flow video
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      recordVideo: { dir: `${OUT}/video-mobile`, size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    const video = page.video();
    await page.goto('/shop/rings');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);

    await page.getByTestId('filter-toggle-button').click();
    await page.waitForTimeout(500);
    await page
      .getByTestId('mobile-filter-drawer')
      .getByRole('checkbox', { name: /^Yellow Gold\s/i })
      .click();
    await page.waitForTimeout(450);
    await page
      .getByTestId('mobile-filter-drawer')
      .getByRole('button', { name: /Show 4 pieces/i })
      .click();
    await page.waitForTimeout(650);

    await ctx.close();
    if (video) await video.saveAs(`${OUT}/phase09-mobile-shopping.webm`);
    rmSync(`${OUT}/video-mobile`, { recursive: true, force: true });
  }
});
