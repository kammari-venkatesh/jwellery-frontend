import AxeBuilder from '@axe-core/playwright';

import { expect, hasHorizontalOverflow, test } from './fixtures.js';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test.describe('Phase 06 — Collections, Occasions & Gifting', () => {
  test('renders exact homepage section hierarchy from Hero through The Art of Gifting', async ({
    page,
  }) => {
    await page.goto('/');
    const ids = [
      'cinematic-hero',
      'shop-by-category',
      'new-arrivals',
      'bestsellers',
      'featured-collections',
      'shop-by-occasion',
      'art-of-gifting',
    ];
    const boxes = await Promise.all(ids.map((id) => page.getByTestId(id).boundingBox()));
    for (let i = 1; i < boxes.length; i += 1) {
      expect(boxes[i].y, `section ${ids[i]} follows ${ids[i - 1]}`).toBeGreaterThanOrEqual(
        Math.floor(boxes[i - 1].y + boxes[i - 1].height - 2),
      );
    }

    for (const testId of ['featured-collections', 'shop-by-occasion', 'art-of-gifting']) {
      const section = page.getByTestId(testId);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toHaveAttribute('data-revealed', 'true');
    }

    const imgs = await page
      .locator('#featured-collections img, #shop-by-occasion img, #art-of-gifting img')
      .evaluateAll((list) => list.map((img) => ({ complete: img.complete, w: img.naturalWidth })));
    for (const img of imgs) {
      expect(img.complete).toBe(true);
      expect(img.w).toBeGreaterThan(0);
    }
  });

  test('Featured Collections desktop asymmetric offset, hover stability, and navigation work', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Desktop asymmetric editorial verification');
    await page.goto('/');
    const collections = page.getByTestId('featured-collections');
    await collections.scrollIntoViewIfNeeded();
    await expect(collections).toHaveAttribute('data-revealed', 'true');

    const metrics = await collections.evaluate((el) => {
      const c1 = el
        .querySelector('[data-testid="collection-card-everyday-gold"]')
        .getBoundingClientRect();
      const c2 = el
        .querySelector('[data-testid="collection-card-modern-heirlooms"]')
        .getBoundingClientRect();
      return {
        c1Width: c1.width,
        c2Width: c2.width,
        verticalOffset: Math.round(c2.y - c1.y),
        sideBySide: c2.left > c1.right,
      };
    });
    expect(metrics.sideBySide).toBe(true);
    expect(metrics.c1Width).toBeGreaterThan(metrics.c2Width);
    expect(metrics.verticalOffset).toBeGreaterThanOrEqual(36);

    const beforeHeight = (await collections.boundingBox()).height;
    await page.getByTestId('collection-card-everyday-gold').hover();
    await page.waitForTimeout(450);
    expect((await collections.boundingBox()).height).toBeCloseTo(beforeHeight, 0);

    await page.getByTestId('collection-card-everyday-gold').click();
    await expect(page).toHaveURL(/\/collections\/everyday-gold$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Everyday Gold' })).toBeVisible();
  });

  test('Shop by Occasion uses 3 columns on desktop/tablet and mobile swipe gallery', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Cross-viewport Occasion layout check');

    // Desktop & Tablet 3 columns
    for (const width of [1440, 768]) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height: 950 } });
      const p = await ctx.newPage();
      await p.goto('/');
      const gallery = p.getByTestId('occasion-gallery');
      await gallery.scrollIntoViewIfNeeded();
      const cols = await gallery.evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length,
      );
      expect(cols, `occasion columns at ${width}px`).toBe(3);
      await ctx.close();
    }

    // Mobile 390 horizontal swipe gallery (~1.3–1.6 visible cards)
    const mCtx = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const mPage = await mCtx.newPage();
    await mPage.goto('/');
    const gallery = mPage.getByTestId('occasion-gallery');
    await gallery.scrollIntoViewIfNeeded();
    const metrics = await gallery.evaluate((el) => {
      const cards = [...el.children].map((n) => n.getBoundingClientRect());
      return {
        scrollW: el.scrollWidth,
        clientW: el.clientWidth,
        card2Left: cards[1].left,
        card2Right: cards[1].right,
        vw: window.innerWidth,
      };
    });
    expect(metrics.scrollW).toBeGreaterThan(metrics.clientW);
    expect(metrics.card2Left).toBeLessThan(metrics.vw);
    expect(metrics.card2Right).toBeGreaterThan(metrics.vw);
    await mCtx.close();
  });

  test('The Art of Gifting renders split layout, suppresses budget pills, and links cleanly', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Desktop Gifting split check');
    await page.goto('/');
    const gifting = page.getByTestId('art-of-gifting');
    await gifting.scrollIntoViewIfNeeded();
    await expect(gifting).toHaveAttribute('data-revealed', 'true');

    await expect(gifting.getByText(/Under ₹5,000/i)).toHaveCount(0);
    const split = await gifting.evaluate((el) => {
      const copy = el
        .querySelector('h2')
        .closest('div')
        .parentElement.parentElement.getBoundingClientRect();
      const fig = el.querySelector('figure').getBoundingClientRect();
      const total = fig.right - copy.left;
      return { mediaRatio: fig.width / total, mediaRightOfCopy: fig.left > copy.left };
    });
    expect(split.mediaRightOfCopy).toBe(true);
    expect(split.mediaRatio).toBeGreaterThanOrEqual(0.5);

    await gifting.getByRole('link', { name: 'Gifts for Her' }).click();
    await expect(page).toHaveURL(/\/gifting\/for-her$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Gifts for Her' })).toBeVisible();
  });

  test('no horizontal overflow across 320..1920 & reduced motion homepage passes axe-core', async ({
    browser,
    baseURL,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Sweep widths & full axe audit once');
    const widths = [320, 390, 480, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height: 900 } });
      const p = await ctx.newPage();
      await p.goto('/');
      for (const id of ['featured-collections', 'shop-by-occasion', 'art-of-gifting']) {
        await p.getByTestId(id).scrollIntoViewIfNeeded();
      }
      await p.waitForTimeout(200);
      expect(await hasHorizontalOverflow(p), `overflow at ${width}px`).toBe(false);
      await ctx.close();
    }

    const rCtx = await browser.newContext({
      baseURL,
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rPage = await rCtx.newPage();
    await rPage.goto('/');
    await rPage.getByTestId('art-of-gifting').scrollIntoViewIfNeeded();
    await expect(rPage.getByTestId('featured-collections')).toHaveAttribute(
      'data-revealed',
      'true',
    );
    await expect(rPage.getByTestId('shop-by-occasion')).toHaveAttribute('data-revealed', 'true');
    await expect(rPage.getByTestId('art-of-gifting')).toHaveAttribute('data-revealed', 'true');
    const { violations } = await new AxeBuilder({ page: rPage }).withTags(WCAG_TAGS).analyze();
    expect(violations).toEqual([]);
    await rCtx.close();
  });
});
