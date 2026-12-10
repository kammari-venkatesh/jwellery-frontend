/**
 * Phase 05 visual verification captures and motion recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase05/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase05';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 05 screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in desktop-1440.');
});

async function settleHero(page) {
  await expect(page.getByTestId('cinematic-hero')).toHaveAttribute(
    'data-entrance-complete',
    'true',
    { timeout: 8000 },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

test('Phase 05 desktop, tablet, mobile, and Quick View screenshots', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);

  // Desktop 1440: full homepage + isolated New Arrivals + Bestsellers + Quick View
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);

    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);

    const newArrivals = page.getByTestId('new-arrivals');
    await newArrivals.scrollIntoViewIfNeeded();
    await expect(newArrivals).toHaveAttribute('data-revealed', 'true');
    await page.waitForTimeout(1100);
    await newArrivals.screenshot({ path: `${OUT}/02-new-arrivals-1440.png` });

    const bestsellers = page.getByTestId('bestsellers');
    await bestsellers.scrollIntoViewIfNeeded();
    await expect(bestsellers).toHaveAttribute('data-revealed', 'true');
    await page.waitForTimeout(1200);
    await bestsellers.screenshot({ path: `${OUT}/03-bestsellers-1440.png` });

    // Scroll back to top cleanly before full-page snapshot
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/01-full-homepage-1440.png`, fullPage: true });

    // Quick View opened from Bestsellers
    await bestsellers.scrollIntoViewIfNeeded();
    const firstBs = bestsellers.locator('article').first();
    await firstBs.hover();
    await page.waitForTimeout(350);
    await firstBs.getByRole('button', { name: 'Quick view: Aurelia Solitaire Ring' }).click();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${OUT}/08-quick-view-1440.png` });
    await ctx.close();
  }

  // Tablet 768
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 768, height: 1024 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('new-arrivals').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page
      .getByTestId('new-arrivals')
      .screenshot({ path: `${OUT}/04-new-arrivals-tablet-768.png` });
    await page.getByTestId('bestsellers').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page
      .getByTestId('bestsellers')
      .screenshot({ path: `${OUT}/05-bestsellers-tablet-768.png` });
    await ctx.close();
  }

  // Mobile 390
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('new-arrivals').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page
      .getByTestId('new-arrivals')
      .screenshot({ path: `${OUT}/06-new-arrivals-mobile-390.png` });
    await page.getByTestId('bestsellers').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page
      .getByTestId('bestsellers')
      .screenshot({ path: `${OUT}/07-bestsellers-mobile-390.png` });
    await ctx.close();
  }
});

test('Phase 05 motion recordings (carousel nav, mobile swipe, scroll reveal, product hover)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);

  // 1. Product carousel navigation recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase05-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const na = page.getByTestId('new-arrivals');
    await na.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await na.getByRole('button', { name: 'Next new arrivals' }).click();
    await page.waitForTimeout(900);
    await na.getByRole('button', { name: 'Next new arrivals' }).click();
    await page.waitForTimeout(900);
    await na.getByRole('button', { name: 'Previous new arrivals' }).click();
    await page.waitForTimeout(800);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/product-carousel-navigation.webm`);
  }

  // 2. Mobile swipe recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      recordVideo: { dir: 'test-results/phase05-recording', size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('new-arrivals').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    const track = page.getByTestId('new-arrivals-track');
    for (const x of [280, 560, 0]) {
      await track.evaluate((el, left) => el.scrollTo({ left, behavior: 'smooth' }), x);
      await page.waitForTimeout(850);
    }
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/new-arrivals-mobile-swipe.webm`);
  }

  // 3. Editorial scroll reveal (Shop by Category → New Arrivals → Bestsellers)
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase05-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    for (let i = 0; i < 24; i += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(130);
    }
    await page.waitForTimeout(1400);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/editorial-scroll-animation.webm`);
  }

  // 4. Product card hover + crossfade + Quick View reveal recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase05-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const na = page.getByTestId('new-arrivals');
    await na.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    const cards = na.locator('article');
    await cards.nth(0).hover();
    await page.waitForTimeout(950);
    await cards.nth(1).hover();
    await page.waitForTimeout(950);
    await cards.nth(2).hover();
    await page.waitForTimeout(950);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/product-hover.webm`);
  }
});
