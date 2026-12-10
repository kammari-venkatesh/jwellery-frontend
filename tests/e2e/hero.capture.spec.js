/**
 * Phase 03 four-slide hero carousel captures and recordings (not assertions). Runs only with CAPTURE=1:
 *   CAPTURE=1 npx playwright test hero.capture --project=desktop-1440
 * Output: artifacts/hero/ (git-ignored). Files named *synthetic* use the SYNTHETIC test clip
 * (tests/fixtures/media), not campaign footage; every other capture shows the photorealistic campaigns.
 */
import { fileURLToPath } from 'node:url';

import { addScrollRoom, expect, test } from './fixtures.js';

const OUT = 'artifacts/hero';
const MEDIA_DIR = fileURLToPath(new URL('../fixtures/media/', import.meta.url));

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture review screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in the desktop project.');
});

async function serveTestMedia(target) {
  await target.route('**/__hero-test-media/*', (route) => {
    const name = route.request().url().split('/').pop();
    return name === 'missing.webm'
      ? route.fulfill({ status: 200, contentType: 'video/webm', body: 'not a video' })
      : route.fulfill({ path: `${MEDIA_DIR}${name}`, contentType: 'video/webm' });
  });
}

async function settled(page) {
  await expect(page.getByTestId('cinematic-hero')).toHaveAttribute(
    'data-entrance-complete',
    'true',
    { timeout: 8000 },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function shoot(
  browser,
  baseURL,
  { width, height, name, path = '/', reducedMotion, hasTouch = false, act },
) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width, height },
    hasTouch,
    reducedMotion: reducedMotion ?? 'no-preference',
  });
  await serveTestMedia(context);
  const page = await context.newPage();
  await page.goto(path);
  await settled(page);
  if (act) await act(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await context.close();
}

async function advanceToSlide(page, index) {
  const next = page.getByRole('button', { name: 'Next campaign slide' });
  for (let i = 0; i < index; i += 1) {
    await next.click();
    await page.waitForTimeout(1150);
  }
}

test('hero screenshots', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  const shots = [
    { width: 1440, height: 900, name: '01-desktop-1440-first-viewport' },
    {
      width: 1440,
      height: 900,
      name: '01b-desktop-1440-slide-02',
      act: (page) => advanceToSlide(page, 1),
    },
    {
      width: 1440,
      height: 900,
      name: '01c-desktop-1440-slide-03',
      act: (page) => advanceToSlide(page, 2),
    },
    {
      width: 1440,
      height: 900,
      name: '01d-desktop-1440-slide-04',
      act: (page) => advanceToSlide(page, 3),
    },
    { width: 1920, height: 1080, name: '02-desktop-1920' },
    { width: 1024, height: 768, name: '03-desktop-1024' },
    { width: 768, height: 1024, name: '04-tablet-768' },
    { width: 390, height: 844, name: '05-mobile-390', hasTouch: true },
    {
      width: 390,
      height: 844,
      name: '05b-mobile-390-slide-02',
      hasTouch: true,
      act: (page) => advanceToSlide(page, 1),
    },
    {
      width: 390,
      height: 844,
      name: '05c-mobile-390-slide-03',
      hasTouch: true,
      act: (page) => advanceToSlide(page, 2),
    },
    {
      width: 390,
      height: 844,
      name: '05d-mobile-390-slide-04',
      hasTouch: true,
      act: (page) => advanceToSlide(page, 3),
    },
    { width: 320, height: 568, name: '06-mobile-320', hasTouch: true },
    { width: 1440, height: 900, name: '07-reduced-motion-1440', reducedMotion: 'reduce' },
    {
      width: 1440,
      height: 900,
      name: '08-video-paused-synthetic-1440',
      path: '/?hero-media=test',
      act: async (page) => {
        await page.waitForTimeout(2500);
        await page.getByRole('button', { name: 'Pause campaign video' }).click();
        await page.mouse.move(10, 400);
        await page.waitForTimeout(300);
      },
    },
    {
      width: 1440,
      height: 900,
      name: '09-poster-fallback-failed-video-1440',
      path: '/?hero-media=broken',
    },
    {
      width: 1440,
      height: 900,
      name: '10-mega-menu-over-hero-1440',
      act: async (page) => {
        await page.getByRole('button', { name: 'Rings', exact: true }).click();
        await page.waitForTimeout(1200);
      },
    },
    { width: 1280, height: 800, name: 'extra-desktop-1280' },
    { width: 480, height: 854, name: 'extra-mobile-480', hasTouch: true },
  ];
  for (const shot of shots) await shoot(browser, baseURL, shot);
});

/** Short full-motion recordings (WebM). */
async function record(browser, baseURL, viewport, name, path, script, { hasTouch = false } = {}) {
  const context = await browser.newContext({
    baseURL,
    viewport,
    hasTouch,
    reducedMotion: 'no-preference',
    recordVideo: { dir: 'test-results/hero-recording', size: viewport },
  });
  await serveTestMedia(context);
  const page = await context.newPage();
  await page.goto(path);
  await script(page);
  const video = page.video();
  await context.close();
  await video.saveAs(`${OUT}/${name}.webm`);
}

test('hero recordings', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  const desktop = { width: 1280, height: 800 };
  const mobile = { width: 390, height: 844 };

  await record(browser, baseURL, desktop, 'brand-introduction-and-entrance', '/', async (page) => {
    await page.waitForTimeout(3200);
    await page.reload();
    await page.waitForTimeout(2200);
  });

  await record(browser, baseURL, desktop, 'carousel-cycle', '/', async (page) => {
    await settled(page);
    await page.waitForTimeout(1200);
    const next = page.getByRole('button', { name: 'Next campaign slide' });
    for (let i = 0; i < 4; i += 1) {
      await next.click();
      await page.waitForTimeout(2200);
    }
  });

  await record(
    browser,
    baseURL,
    mobile,
    'mobile-swipe',
    '/',
    async (page) => {
      await settled(page);
      await page.waitForTimeout(1000);
      // Dispatch real horizontal touch swipe gestures across the hero surface.
      for (let i = 0; i < 3; i += 1) {
        await page.evaluate(() => {
          const el = document.querySelector('[data-testid="cinematic-hero"]');
          const mkTouch = (x, y) =>
            new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
          el.dispatchEvent(
            new TouchEvent('touchstart', {
              bubbles: true,
              touches: [mkTouch(320, 320)],
              changedTouches: [mkTouch(320, 320)],
            }),
          );
          el.dispatchEvent(
            new TouchEvent('touchend', {
              bubbles: true,
              touches: [],
              changedTouches: [mkTouch(120, 325)],
            }),
          );
        });
        await page.waitForTimeout(1800);
      }
    },
    { hasTouch: true },
  );

  await record(browser, baseURL, desktop, 'real-video-playback', '/', async (page) => {
    await settled(page);
    await page.waitForTimeout(4500);
    await page.getByRole('button', { name: 'Pause campaign video' }).click();
    await page.waitForTimeout(900);
    await page.getByRole('button', { name: 'Play campaign video' }).click();
    await page.waitForTimeout(2500);
  });

  await record(browser, baseURL, desktop, 'desktop-scroll', '/', async (page) => {
    await settled(page);
    await addScrollRoom(page);
    for (let i = 0; i < 12; i += 1) {
      await page.mouse.wheel(0, 70);
      await page.waitForTimeout(110);
    }
    await page.waitForTimeout(900);
    for (let i = 0; i < 12; i += 1) {
      await page.mouse.wheel(0, -70);
      await page.waitForTimeout(110);
    }
    await page.waitForTimeout(1200);
  });
});
