/**
 * Phase 06 visual captures and motion recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase06/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase06';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 06 screenshots.');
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
  await page.waitForTimeout(250);
}

test('Phase 06 screenshots (desktop, tablet, mobile, full homepage)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);

  // Desktop 1440
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);

    for (const [id, file] of [
      ['shop-by-category', null],
      ['new-arrivals', null],
      ['bestsellers', null],
      ['featured-collections', '02-featured-collections-1440.png'],
      ['shop-by-occasion', '03-shop-by-occasion-1440.png'],
      ['art-of-gifting', '04-gifting-1440.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await expect(el).toHaveAttribute('data-revealed', 'true');
      await page.waitForTimeout(1050);
      if (file) await el.screenshot({ path: `${OUT}/${file}` });
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/01-full-homepage-1440.png`, fullPage: true });
    await ctx.close();
  }

  // Tablet 768
  {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 768, height: 1024 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    for (const [id, file] of [
      ['featured-collections', '05-collections-tablet-768.png'],
      ['shop-by-occasion', '06-occasions-tablet-768.png'],
      ['art-of-gifting', '07-gifting-tablet-768.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      await el.screenshot({ path: `${OUT}/${file}` });
    }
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
    for (const [id, file] of [
      ['featured-collections', '08-collections-mobile-390.png'],
      ['shop-by-occasion', '09-occasions-mobile-390.png'],
      ['art-of-gifting', '10-gifting-mobile-390.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      await el.screenshot({ path: `${OUT}/${file}` });
    }
    await ctx.close();
  }
});

test('Phase 06 motion recordings (hover, scroll reveal, mobile swipe, gifting entrance)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);

  // 1. Collection hover recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase06-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const col = page.getByTestId('featured-collections');
    await col.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.getByTestId('collection-card-everyday-gold').hover();
    await page.waitForTimeout(950);
    await page.getByTestId('collection-card-modern-heirlooms').hover();
    await page.waitForTimeout(950);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/collection-hover.webm`);
  }

  // 2. Editorial scroll reveal across Featured Collections → Occasions
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase06-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('bestsellers').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (let i = 0; i < 20; i += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(130);
    }
    await page.waitForTimeout(1300);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/editorial-scroll-reveal.webm`);
  }

  // 3. Mobile Occasion swipe recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      recordVideo: { dir: 'test-results/phase06-recording', size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    const occ = page.getByTestId('shop-by-occasion');
    await occ.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1100);
    const gallery = page.getByTestId('occasion-gallery');
    for (const x of [240, 480, 0]) {
      await gallery.evaluate((el, left) => el.scrollTo({ left, behavior: 'smooth' }), x);
      await page.waitForTimeout(850);
    }
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/mobile-occasion-swipe.webm`);
  }

  // 4. Gifting entrance animation recording
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: 'test-results/phase06-recording', size: { width: 1280, height: 800 } },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('shop-by-occasion').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    for (let i = 0; i < 12; i += 1) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(1500);
    const v = page.video();
    await ctx.close();
    await v.saveAs(`${OUT}/gifting-entrance.webm`);
  }
});
