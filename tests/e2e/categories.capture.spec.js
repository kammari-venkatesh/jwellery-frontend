/**
 * Phase 04 visual verification captures and motion recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase04/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase04';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture review screenshots.');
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

test('Phase 04 screenshots (homepage, categories, tablet, mobile, product cards, quick view)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(180_000);

  // Desktop 1440: full homepage + isolated Shop by Category
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await expect(categories).toHaveAttribute('data-revealed', 'true');
    await page.waitForTimeout(1200);
    await categories.screenshot({ path: `${OUT}/02-category-section-1440.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/01-full-homepage-1440.png`, fullPage: true });
    await ctx.close();
  }

  // Tablet 768
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 768, height: 1024 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await categories.screenshot({ path: `${OUT}/03-category-tablet-768.png` });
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
    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await categories.screenshot({ path: `${OUT}/04-category-mobile-390.png` });

    await page.goto('/design-system');
    const dsProducts = page.locator('#product-cards');
    await dsProducts.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await dsProducts.screenshot({ path: `${OUT}/08-product-cards-mobile-390.png` });
    await ctx.close();
  }

  // Product Cards default, hover, & Quick View on Desktop 1440
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/design-system');
    const dsProducts = page.locator('#product-cards');
    await dsProducts.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await dsProducts.screenshot({ path: `${OUT}/05-product-cards-1440.png` });

    const secondCard = dsProducts.locator('article').nth(1);
    await secondCard.hover();
    await page.waitForTimeout(650);
    await dsProducts.screenshot({ path: `${OUT}/06-product-card-hover-1440.png` });

    const firstCard = dsProducts.locator('article').first();
    await firstCard.hover();
    await page.waitForTimeout(300);
    await firstCard.getByRole('button', { name: 'Quick view: Aurelia Solitaire Ring' }).click();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${OUT}/07-quick-view-1440.png` });
    await ctx.close();
  }
});

test('Phase 04 motion recordings (scroll reveal, hover, mobile swipe)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(180_000);

  // Scroll reveal recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase04-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    for (let i = 0; i < 10; i += 1) {
      await page.mouse.wheel(0, 90);
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(1600);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/category-scroll-reveal.webm`);
  }

  // Category hover recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase04-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const links = categories.locator('a');
    for (let i = 0; i < 4; i += 1) {
      await links.nth(i).hover();
      await page.waitForTimeout(800);
    }
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/category-hover.webm`);
  }

  // Mobile swipe gallery recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      recordVideo: { dir: 'test-results/phase04-recording', size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const categories = page.getByTestId('shop-by-category');
    await categories.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    const gallery = page.getByTestId('category-gallery');
    for (const x of [240, 520, 0]) {
      await gallery.evaluate((el, left) => el.scrollTo({ left, behavior: 'smooth' }), x);
      await page.waitForTimeout(850);
    }
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/category-mobile-swipe.webm`);
  }
});
