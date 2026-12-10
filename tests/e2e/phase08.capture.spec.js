/**
 * Phase 08 visual captures and motion recordings (`CAPTURE=1` only).
 * Output: frontend/artifacts/phase08/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/phase08';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture Phase 08 screenshots.');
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

async function createCaptureContext(browser, options) {
  const ctx = await browser.newContext(options);
  await ctx.addInitScript(() => {
    try {
      window.sessionStorage.setItem('storefront:opening-seen', '1');
    } catch {
      // ignore storage errors
    }
  });
  return ctx;
}

test('Phase 08 screenshots (desktop, tablet, mobile, full homepage)', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(240_000);

  // Desktop 1440
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 1440, height: 900 },
    });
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
      ['brand-story', null],
      ['brand-experience', null],
      ['lifestyle-gallery', null],
      ['newsletter-section', '02-newsletter-1440.png'],
      ['site-footer', '03-footer-1440.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(950);
      if (id === 'site-footer') {
        await page.getByTestId('footer-wordmark').scrollIntoViewIfNeeded();
        await expect(page.getByTestId('footer-wordmark')).toHaveAttribute('data-revealed', 'true');
        await page.waitForTimeout(1150);
      }
      if (file) await el.screenshot({ path: `${OUT}/${file}` });
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}/01-full-homepage-1440.png`, fullPage: true });
    await ctx.close();
  }

  // Tablet 768
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 768, height: 1024 },
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);
    for (const [id, file] of [
      ['newsletter-section', '04-newsletter-tablet-768.png'],
      ['site-footer', '05-footer-tablet-768.png'],
    ]) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1150);
      await el.screenshot({ path: `${OUT}/${file}` });
    }
    await ctx.close();
  }

  // Mobile 390
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);

    const newsletter = page.getByTestId('newsletter-section');
    await newsletter.scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await newsletter.screenshot({ path: `${OUT}/06-newsletter-mobile-390.png` });

    const footer = page.getByTestId('site-footer');
    await footer.scrollIntoViewIfNeeded();
    await page.getByTestId('footer-wordmark').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1150);
    await footer.screenshot({ path: `${OUT}/07-footer-mobile-collapsed-390.png` });

    await footer.getByRole('button', { name: 'Collections' }).click();
    await page.waitForTimeout(450);
    await footer.screenshot({ path: `${OUT}/08-footer-mobile-expanded-390.png` });
    await ctx.close();
  }

  // Narrow Mobile 320
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 320, height: 640 },
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.goto('/');
    await settleHero(page);

    const footer = page.getByTestId('site-footer');
    await footer.scrollIntoViewIfNeeded();
    await page.getByTestId('footer-wordmark').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1150);
    await footer.screenshot({ path: `${OUT}/09-footer-mobile-320.png` });
    await ctx.close();
  }
});

test('Phase 08 desktop scroll, newsletter validation and oversized wordmark recording', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(120_000);
  const ctx = await createCaptureContext(browser, {
    baseURL,
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: `${OUT}/video-desktop`, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  const video = page.video();
  await page.goto('/');
  await settleHero(page);

  await page.getByTestId('newsletter-section').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.getByLabel('Email address').fill('patron@example.com');
  await page.getByRole('button', { name: 'Subscribe' }).click();
  await page.waitForTimeout(700);

  await page.getByTestId('footer-wordmark').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);

  await ctx.close();
  if (video) await video.saveAs(`${OUT}/phase08-desktop-walkthrough.webm`);
});

test('Phase 08 dedicated wordmark animation and mobile accordion recordings', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(120_000);

  // Wordmark entrance recording (scroll stops just above wordmark, then scrolls smoothly to trigger)
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: `${OUT}/video-wordmark`, size: { width: 1440, height: 900 } },
    });
    const page = await ctx.newPage();
    const video = page.video();
    await page.goto('/');
    await settleHero(page);
    await page.getByTestId('newsletter-section').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page
      .getByTestId('site-footer')
      .evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'end' }));
    await page.waitForTimeout(1600);
    await ctx.close();
    if (video) await video.saveAs(`${OUT}/phase08-wordmark-reveal.webm`);
  }

  // Mobile footer accordions recording (390x844)
  {
    const ctx = await createCaptureContext(browser, {
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      recordVideo: { dir: `${OUT}/video-mobile-accordion`, size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    const video = page.video();
    await page.goto('/');
    await settleHero(page);
    const footer = page.getByTestId('site-footer');
    await footer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    for (const label of ['Collections', 'Client Care', 'Collections']) {
      await footer.getByRole('button', { name: label }).click();
      await page.waitForTimeout(550);
    }
    await ctx.close();
    if (video) await video.saveAs(`${OUT}/phase08-mobile-accordion.webm`);
  }
});
