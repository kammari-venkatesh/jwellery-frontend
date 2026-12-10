import { fileURLToPath } from 'node:url';

import { addScrollRoom, expect, hasHorizontalOverflow, test } from './fixtures.js';

/*
 * Phase 03 four-slide homepage hero carousel in a real browser.
 *
 * Slide 01 uses the trimmed campaign MP4 film (desktop + mobile portrait + WebP posters), while
 * Slides 02–04 use generated photorealistic campaign WebPs (`video: null`).
 * `?hero-media=test|broken|none` exercises synthetic codec tests, error recovery and no-video mode.
 */
const MEDIA_DIR = fileURLToPath(new URL('../fixtures/media/', import.meta.url));
const isDesktop = (info) => info.project.name === 'desktop-1440';

async function serveTestMedia(page) {
  const requested = [];
  await page.route('**/__hero-test-media/*', (route) => {
    const name = route.request().url().split('/').pop();
    requested.push(name);
    if (name === 'missing.webm') {
      return route.fulfill({ status: 200, contentType: 'video/webm', body: 'not a video' });
    }
    return route.fulfill({ path: `${MEDIA_DIR}${name}`, contentType: 'video/webm' });
  });
  return requested;
}

const hero = (page) => page.getByTestId('cinematic-hero');

async function waitForEntrance(page) {
  await expect(hero(page)).toHaveAttribute('data-entrance-complete', 'true', { timeout: 6000 });
}

async function videoState(page) {
  return page.evaluate(() => {
    const video = document.querySelector('[data-testid="hero-video"]');
    return video
      ? {
          paused: video.paused,
          time: video.currentTime,
          ready: video.readyState,
          src: video.currentSrc,
        }
      : null;
  });
}

/** Lowest WCAG contrast of the copy against the pixels actually behind it (copy hidden). */
async function contrastBehindCopy(page) {
  const boxes = await page.evaluate(() => {
    const root = document.querySelector('[data-testid="cinematic-hero"]');
    const origin = root.getBoundingClientRect();
    const entering = root.querySelector('[data-copy-state="entering"]');
    const [eyebrow, supporting] = entering.querySelectorAll('p');
    const parseColor = (cssColor) => {
      const nums = (cssColor.match(/[\d.]+/g) || []).map(Number);
      return {
        rgb: [nums[0] ?? 48, nums[1] ?? 42, nums[2] ?? 36],
        alpha: nums.length >= 4 ? nums[3] : 1,
      };
    };
    const pick = (el) => {
      const r = el.getBoundingClientRect();
      const { rgb, alpha } = parseColor(getComputedStyle(el).color);
      return { x: r.x - origin.x, y: r.y - origin.y, w: r.width, h: r.height, rgb, alpha };
    };
    return {
      headline: pick(entering.querySelector('h1')),
      eyebrow: pick(eyebrow),
      supporting: pick(supporting),
    };
  });
  const style = await page.addStyleTag({
    content: '[data-testid="cinematic-hero"] :is(h1, p, a) { visibility: hidden !important; }',
  });
  const png = await hero(page).screenshot();
  await style.evaluate((node) => node.remove());
  return page.evaluate(
    async ({ b64, boxes }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${b64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const lin = (c) => {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const result = {};
      for (const [name, box] of Object.entries(boxes)) {
        const data = ctx.getImageData(box.x, box.y, Math.max(1, box.w), Math.max(1, box.h)).data;
        let worst = Infinity;
        for (let i = 0; i < data.length; i += 4 * 3) {
          const bg = [data[i], data[i + 1], data[i + 2]];
          const fg = box.rgb.map((c, k) => c * box.alpha + bg[k] * (1 - box.alpha));
          const a = lum(...bg);
          const b = lum(...fg);
          worst = Math.min(worst, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
        }
        result[name] = Math.round(worst * 100) / 100;
      }
      return result;
    },
    { b64: png.toString('base64'), boxes },
  );
}

test.describe('homepage hero carousel', () => {
  test('fills the first viewport under the header with one H1 and a working CTA', async ({
    page,
  }, info) => {
    await page.goto('/');
    await expect(hero(page)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Elegance Beyond Time.' }),
    ).toBeVisible();
    await waitForEntrance(page);

    const box = await page.evaluate(() => {
      const h = document.querySelector('[data-testid="cinematic-hero"]').getBoundingClientRect();
      const header = document.querySelector('[data-testid="site-header"]').getBoundingClientRect();
      return { top: h.top, height: h.height, headerBottom: header.bottom, vh: innerHeight };
    });
    expect(Math.abs(box.top - box.headerBottom)).toBeLessThanOrEqual(1);
    const minimum = info.project.name === 'mobile-390' ? 448 : 544;
    expect(
      Math.abs(box.top + box.height - Math.max(box.vh, box.top + minimum)),
    ).toBeLessThanOrEqual(1);
    expect(await hasHorizontalOverflow(page)).toBe(false);

    const font = await page.getByRole('heading', { level: 1 }).evaluate((el) => {
      const s = getComputedStyle(el);
      return { family: s.fontFamily, weight: s.fontWeight, synthesis: s.fontSynthesis };
    });
    expect(font.family).toMatch(/^Marcellus/);
    expect(font.weight).toBe('400');
    expect(await page.evaluate(() => document.fonts.check('400 64px Marcellus', 'Elegance'))).toBe(
      true,
    );

    await hero(page).getByRole('link', { name: 'Explore the Collection' }).click();
    await expect(page).toHaveURL(/\/collections\/signature$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Signature Collection' }),
    ).toBeVisible();
  });

  test('cycles through all four campaigns with stable height, accessible controls and keyboard nav', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForEntrance(page);
    const initialHeight = (await hero(page).boundingBox()).height;

    const controls = page.getByTestId('hero-carousel-controls');
    await expect(controls).toContainText('01');
    await expect(controls).toContainText('04');

    const expected = [
      { id: 'everyday-gold', title: 'Made to Be Worn.', num: '02' },
      { id: 'modern-heirlooms', title: 'Modern Heirlooms.', num: '03' },
      { id: 'gifting', title: 'Something to Remember.', num: '04' },
      { id: 'signature', title: 'Elegance Beyond Time.', num: '01' },
    ];

    const next = page.getByRole('button', { name: 'Next campaign slide' });
    for (const step of expected) {
      await next.click();
      await expect(hero(page)).toHaveAttribute('data-active-slide', step.id);
      await expect(page.getByRole('heading', { level: 1, name: step.title })).toBeVisible();
      await expect(controls).toContainText(step.num);
      expect((await hero(page).boundingBox()).height).toBeCloseTo(initialHeight, 0);
    }

    // Keyboard Left/Right and pause/resume controls
    await next.focus();
    await page.keyboard.press('ArrowRight');
    await expect(hero(page)).toHaveAttribute('data-active-slide', 'everyday-gold');
    await page.keyboard.press('ArrowLeft');
    await expect(hero(page)).toHaveAttribute('data-active-slide', 'signature');

    const pause = page.getByRole('button', { name: 'Pause campaign carousel' });
    const pauseBox = await pause.boundingBox();
    expect(Math.min(pauseBox.width, pauseBox.height)).toBeGreaterThanOrEqual(44);
    await pause.click();
    await expect(page.getByRole('button', { name: 'Resume campaign carousel' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('supports horizontal touch swipe gestures on mobile', async ({ page }, info) => {
    test.skip(isDesktop(info), 'Touch swipe verification runs on mobile/tablet projects');
    await page.goto('/');
    await waitForEntrance(page);
    await expect(hero(page)).toHaveAttribute('data-active-slide', 'signature');

    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="cinematic-hero"]');
      const mk = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      el.dispatchEvent(
        new TouchEvent('touchstart', {
          bubbles: true,
          touches: [mk(300, 280)],
          changedTouches: [mk(300, 280)],
        }),
      );
      el.dispatchEvent(
        new TouchEvent('touchend', {
          bubbles: true,
          touches: [],
          changedTouches: [mk(100, 285)],
        }),
      );
    });
    await expect(hero(page)).toHaveAttribute('data-active-slide', 'everyday-gold');
    await expect(page.getByRole('heading', { level: 1, name: 'Made to Be Worn.' })).toBeVisible();
  });

  test('brand introduction plays once per session and never blocks the header', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(hero(page)).toHaveAttribute('data-entrance', 'intro');
    await expect(page.getByTestId('brand-introduction')).toBeAttached();

    await page.getByRole('button', { name: 'Search' }).first().click();
    await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await waitForEntrance(page);
    await expect(page.getByTestId('brand-introduction')).toHaveCount(0);

    await hero(page).getByRole('link', { name: 'Explore the Collection' }).click();
    await page
      .getByRole('link', { name: /SIGMA, home/ })
      .first()
      .click();
    await expect(hero(page)).toHaveAttribute('data-entrance', 'enter');
    await expect(page.getByTestId('brand-introduction')).toHaveCount(0);
    await page.reload();
    await expect(hero(page)).toHaveAttribute('data-entrance', 'enter');
    await waitForEntrance(page);
  });

  test('entrance does not shift layout', async ({ page }) => {
    await page.addInitScript(() => {
      window.__shifts = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.__shifts += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/');
    const before = await hero(page).boundingBox();
    await waitForEntrance(page);
    expect(await hero(page).boundingBox()).toEqual(before);
    expect(await page.evaluate(() => window.__shifts)).toBeLessThan(0.01);
  });

  test('poster fallback without footage: complete imagery, no video, no dead video control', async ({
    page,
  }, info) => {
    await page.goto('/?hero-media=none');
    await expect(hero(page)).toHaveAttribute('data-media', 'poster');
    const poster = page.getByTestId('hero-poster');
    await expect(poster).toBeVisible();
    const image = await poster.evaluate((img) => ({ w: img.naturalWidth, src: img.currentSrc }));
    expect(image.w).toBeGreaterThan(0);
    expect(image.src).toMatch(
      isDesktop(info) ? /hero-campaign-video-desktop-poster/ : /hero-campaign-video-mobile-poster/,
    );
    await expect(page.getByTestId('hero-video')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /campaign video/i })).toHaveCount(0);
  });

  test('Slide 01 plays real trimmed MP4 campaign video muted inline and stops on Slide 02', async ({
    page,
  }, info) => {
    await page.goto('/');
    await expect(hero(page)).toHaveAttribute('data-media', 'video');
    await expect.poll(async () => (await videoState(page))?.time ?? 0).toBeGreaterThan(0.25);
    const state = await videoState(page);
    expect(state.paused).toBe(false);
    expect(state.src).toMatch(isDesktop(info) ? /hero-campaign-desktop/ : /hero-campaign-mobile/);
    expect(await page.getByTestId('hero-video').evaluate((v) => v.muted)).toBe(true);
    await expect(page.getByTestId('hero-media')).toHaveAttribute('data-status', 'playing');

    const pause = page.getByRole('button', { name: 'Pause campaign video' });
    await expect(pause).toBeVisible();
    await pause.click();
    expect((await videoState(page)).paused).toBe(true);
    await page.getByRole('button', { name: 'Play campaign video' }).click();
    await expect.poll(async () => (await videoState(page)).paused).toBe(false);

    await page.getByRole('button', { name: 'Next campaign slide' }).click();
    await expect(hero(page)).toHaveAttribute('data-active-slide', 'everyday-gold');
    await expect(hero(page)).toHaveAttribute('data-media', 'poster');
    await page.waitForTimeout(1200);
    await expect(page.getByTestId('hero-video')).toHaveCount(0);
  });

  test('copy keeps WCAG contrast across all four slides', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');
    await waitForEntrance(page);
    for (let i = 0; i < 4; i += 1) {
      await page.waitForTimeout(1100);
      const contrast = await contrastBehindCopy(page);
      expect(contrast.headline, `slide ${i + 1} headline`).toBeGreaterThanOrEqual(3);
      expect(contrast.eyebrow, `slide ${i + 1} eyebrow`).toBeGreaterThanOrEqual(4.5);
      expect(contrast.supporting, `slide ${i + 1} supporting`).toBeGreaterThanOrEqual(4.5);
      if (i < 3) {
        await page.getByRole('button', { name: 'Next campaign slide' }).click();
      }
    }
  });

  test('CTA hover moves its arrow (desktop)', async ({ page }, info) => {
    test.skip(!isDesktop(info), 'hover interaction is a fine-pointer behaviour');
    await page.goto('/');
    await waitForEntrance(page);
    const arrow = hero(page).getByRole('link', { name: 'Explore the Collection' }).locator('svg');
    await expect(arrow).toHaveCSS('transform', 'none');
    await hero(page).getByRole('link', { name: 'Explore the Collection' }).hover();
    await expect(arrow).not.toHaveCSS('transform', 'none');
  });

  test('mega menu and search layer above the hero (desktop)', async ({ page }, info) => {
    test.skip(!isDesktop(info), 'mega menus are desktop navigation');
    await page.goto('/');
    await waitForEntrance(page);
    await page.getByRole('button', { name: 'Rings', exact: true }).click();
    await expect(page.getByRole('link', { name: 'All Rings' })).toBeVisible();
    const onTop = await page.getByRole('link', { name: 'All Rings' }).evaluate((link) => {
      const r = link.getBoundingClientRect();
      return (
        document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === link ||
        link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      );
    });
    expect(onTop).toBe(true);
    await page.keyboard.press('Escape');
  });
});

test.describe('hero video playback — SYNTHETIC test clip (real decoding, not campaign footage)', () => {
  test('autoplays muted inline, loads one source set, pauses and resumes on request', async ({
    page,
  }, info) => {
    const requested = await serveTestMedia(page);
    await page.goto('/?hero-media=test');
    await expect(hero(page)).toHaveAttribute('data-media', 'video');
    await expect.poll(async () => (await videoState(page))?.time ?? 0).toBeGreaterThan(0.3);
    const state = await videoState(page);
    expect(state.paused).toBe(false);
    expect(state.src).toMatch(isDesktop(info) ? /hero-test-desktop/ : /hero-test-mobile/);
    expect(new Set(requested).size).toBe(1);
    expect(await page.getByTestId('hero-video').evaluate((v) => v.muted)).toBe(true);
    await expect(page.getByTestId('hero-media')).toHaveAttribute('data-status', 'playing');

    const pause = page.getByRole('button', { name: 'Pause campaign video' });
    await expect(pause).toBeVisible();
    const size = await pause.boundingBox();
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
    await pause.click();
    expect((await videoState(page)).paused).toBe(true);

    await page.reload();
    await expect(page.getByRole('button', { name: 'Play campaign video' })).toBeVisible();
    await page.waitForTimeout(800);
    expect((await videoState(page)).paused).toBe(true);

    await page.getByRole('button', { name: 'Play campaign video' }).click();
    await expect.poll(async () => (await videoState(page)).paused).toBe(false);
    await expect(page.getByRole('button', { name: 'Pause campaign video' })).toBeFocused();
  });

  test('pauses when the hero leaves the viewport and resumes on return', async ({ page }) => {
    await serveTestMedia(page);
    await page.goto('/?hero-media=test');
    await expect.poll(async () => (await videoState(page))?.paused ?? true).toBe(false);
    await addScrollRoom(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(async () => (await videoState(page)).paused).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(async () => (await videoState(page)).paused).toBe(false);
  });

  test('copy keeps WCAG contrast against playing video frames', async ({ page }) => {
    await serveTestMedia(page);
    await page.goto('/?hero-media=test');
    await waitForEntrance(page);
    for (const at of [1.5, 6]) {
      await expect.poll(async () => (await videoState(page)).time).toBeGreaterThan(at);
      const contrast = await contrastBehindCopy(page);
      expect(contrast.headline, `headline at ${at}s`).toBeGreaterThanOrEqual(3);
      expect(contrast.eyebrow, `eyebrow at ${at}s`).toBeGreaterThanOrEqual(4.5);
      expect(contrast.supporting, `supporting at ${at}s`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('an undecodable source falls back to the poster with no control', async ({ page }) => {
    await serveTestMedia(page);
    await page.goto('/?hero-media=broken');
    await expect(page.getByTestId('hero-media')).toHaveAttribute('data-status', 'error');
    await expect(page.getByTestId('hero-poster')).toBeVisible();
    await expect(page.getByTestId('hero-video')).toBeHidden();
    await expect(page.getByRole('button', { name: /campaign video/i })).toHaveCount(0);
  });
});

test.describe('hero under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is final at once, no introduction, no autoplay, manual play works', async ({
    page,
  }) => {
    await serveTestMedia(page);
    await page.goto('/?hero-media=test');
    await expect(hero(page)).toHaveAttribute('data-entrance', 'none');
    await expect(hero(page)).toHaveAttribute('data-entrance-complete', 'true');
    await expect(page.getByTestId('brand-introduction')).toHaveCount(0);
    await expect(hero(page).getByRole('link', { name: 'Explore the Collection' })).toHaveCSS(
      'opacity',
      '1',
    );
    await expect(page.getByTestId('hero-media')).toHaveCSS('animation-name', 'none');
    await page.waitForTimeout(800);
    const state = await videoState(page);
    expect(state.paused).toBe(true);
    expect(state.time).toBe(0);
    await page.getByRole('button', { name: 'Play campaign video' }).click();
    await expect.poll(async () => (await videoState(page)).paused).toBe(false);
  });
});
