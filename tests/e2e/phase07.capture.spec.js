/**
 * Phase 07 visual captures and motion recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase07/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase07';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 07 screenshots.');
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

test('Phase 07 screenshots (desktop, tablet, mobile, full homepage)', async ({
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
      ['featured-collections', null],
      ['shop-by-occasion', null],
      ['art-of-gifting', null],
      ['brand-story', '02-brand-story-1440.png'],
      ['brand-experience', '03-brand-experience-1440.png'],
      ['lifestyle-gallery', '04-lifestyle-gallery-1440.png'],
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
      ['brand-story', '05-brand-story-tablet-768.png'],
      ['brand-experience', '06-brand-experience-tablet-768.png'],
      ['lifestyle-gallery', '07-lifestyle-gallery-tablet-768.png'],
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
      ['brand-story', '08-brand-story-mobile-390.png'],
      ['brand-experience', '09-brand-experience-mobile-390.png'],
      ['lifestyle-gallery', '10-lifestyle-gallery-mobile-390.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      await el.screenshot({ path: `${OUT}/${file}` });
    }
    await ctx.close();
  }

  // Narrow Mobile 320
  {
    const ctx = await browser.newContext({
      baseURL,
      viewport: { width: 320, height: 640 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    for (const [id, file] of [
      ['brand-experience', '11-brand-experience-mobile-320.png'],
      ['lifestyle-gallery', '12-lifestyle-gallery-mobile-320.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      await el.screenshot({ path: `${OUT}/${file}` });
    }
    await ctx.close();
  }
});

test('Phase 07 desktop scroll and hover motion recording', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: `${OUT}/video-desktop`, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  const video = page.video();
  await page.goto('/');
  await settleHero(page);

  for (const id of ['art-of-gifting', 'brand-story', 'brand-experience', 'lifestyle-gallery']) {
    await page.getByTestId(id).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1150);
  }
  await page.getByTestId('lifestyle-gallery').locator('ul a').first().hover();
  await page.waitForTimeout(600);
  await page.getByTestId('lifestyle-gallery').locator('ul a').nth(1).hover();
  await page.waitForTimeout(600);

  await ctx.close();
  if (video) await video.saveAs(`${OUT}/phase07-desktop-walkthrough.webm`);
});

test('Phase 07 mobile lifestyle gallery swipe recording', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    recordVideo: { dir: `${OUT}/video-mobile`, size: { width: 390, height: 844 } },
  });
  const page = await ctx.newPage();
  const video = page.video();
  await page.goto('/');
  await settleHero(page);

  const gallery = page.getByTestId('lifestyle-gallery');
  await gallery.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await gallery.locator('ul').evaluate((el) => el.scrollBy({ left: 220, behavior: 'smooth' }));
  await page.waitForTimeout(900);
  await gallery.locator('ul').evaluate((el) => el.scrollBy({ left: 220, behavior: 'smooth' }));
  await page.waitForTimeout(800);

  await ctx.close();
  if (video) await video.saveAs(`${OUT}/phase07-mobile-swipe.webm`);
});
