import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './fixtures.js';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa'];
const SUPPORTING = [
  '/story',
  '/lookbook',
  '/assistance',
  '/faq',
  '/shipping-info',
  '/returns',
  '/payment-info',
  '/care',
  '/size-guide',
  '/privacy',
  '/terms',
  '/cookies',
  '/accessibility',
];
/** Pages whose links are audited: every surface the brief lists. */
const SOURCES = [
  '/',
  '/shop',
  '/products/demo-ring-01',
  '/bag',
  '/wishlist',
  '/checkout',
  '/account',
  '/account/sign-in',
  ...SUPPORTING,
];
const WIDTHS = [320, 375, 390, 430, 480, 768, 1024, 1280, 1440, 1920];

async function internalHrefs(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
  );
}

test.describe('Phase 13 link integrity', () => {
  test('every internal link on every audited surface resolves; no href="#"', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'One crawl is enough (links are shared).');
    test.setTimeout(240_000);
    await page.addInitScript(() => {
      if (sessionStorage.getItem('p13-seeded')) return;
      sessionStorage.setItem('p13-seeded', '1');
      localStorage.setItem(
        'ayra:bag:v2',
        JSON.stringify({
          version: 2,
          lines: [
            {
              productId: 'demo-earrings-01',
              variantId: 'demo-earrings-01--white-gold',
              options: {},
              quantity: 1,
              addedAt: 1,
            },
          ],
        }),
      );
      localStorage.setItem(
        'ayra:wishlist:v2',
        JSON.stringify({ version: 2, ids: ['demo-ring-01'] }),
      );
    });
    const targets = new Set();
    for (const source of SOURCES) {
      await page.goto(source);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeAttached();
      for (const href of await internalHrefs(page)) {
        expect(href, `${source} has an empty link`).not.toMatch(/^#?$/);
        if (href.startsWith('/')) targets.add(href.split('#')[0]);
      }
    }
    const broken = [];
    for (const target of [...targets].sort()) {
      await page.goto(target);
      await page.waitForLoadState('domcontentloaded');
      await expect(page.locator('h1').first()).toBeAttached();
      if (await page.getByTestId('not-found-page').count()) broken.push(target);
    }
    expect(broken).toEqual([]);
    expect(targets.size).toBeGreaterThan(50);
  });

  test('footer and in-page links navigate in-app; back and forward restore scroll', async ({
    page,
  }) => {
    await page.goto('/faq');
    await page.evaluate(() => {
      window.__ayraSameDocument = true;
    });
    await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page
      .getByRole('navigation', { name: 'Policies' })
      .getByRole('link', { name: 'Terms of Use' })
      .click();
    await expect(page.getByRole('heading', { level: 1, name: 'Terms of Use' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeVisible();
    await page.goBack();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Frequently Asked Questions' }),
    ).toBeVisible();
    // Scroll position comes back after back/forward (ScrollRestoration).
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(150);
    await page
      .getByRole('navigation', { name: 'Client care' })
      .getByRole('link', { name: 'Size Guide' })
      .click();
    await expect(page.getByRole('heading', { level: 1, name: 'Size Guide' })).toBeVisible();
    await page.goBack();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Frequently Asked Questions' }),
    ).toBeVisible();
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(400);
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1, name: 'Size Guide' })).toBeVisible();
    expect(await page.evaluate(() => window.__ayraSameDocument)).toBe(true);
  });

  test('unknown routes offer recovery', async ({ page }) => {
    await page.goto('/no-such-page');
    const nav = page.getByRole('navigation', { name: 'Ways forward' });
    await nav.getByRole('link', { name: 'Personal assistance' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Personal Assistance' }),
    ).toBeVisible();
  });
});

test.describe('Phase 13 supporting pages', () => {
  for (const path of SUPPORTING) {
    test(`axe and no overflow: ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId('content-page')).toBeVisible();
      const scan = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(scan.violations).toEqual([]);
      const width = page.viewportSize().width;
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    });
  }

  test('responsive widths 320–1920: no overflow and readable line length', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'Widths are set explicitly.');
    test.setTimeout(180_000); // 10 widths × 5 pages
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/story', '/faq', '/privacy', '/assistance', '/lookbook']) {
        await page.goto(path);
        await expect(page.getByTestId('content-page')).toBeVisible();
        const metrics = await page.evaluate(() => {
          const paragraph = document.querySelector(
            '[data-testid="content-page"] main p, [data-testid="content-page"] section p',
          );
          const fontSize = paragraph ? parseFloat(getComputedStyle(paragraph).fontSize) : 16;
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            measure: paragraph ? paragraph.getBoundingClientRect().width / (fontSize * 0.5) : 0,
          };
        });
        expect(metrics.overflow, `${path} @ ${width}`).toBeLessThanOrEqual(0);
        // Roughly ≤ 90 characters per line (0.5em average glyph width).
        expect(metrics.measure, `${path} @ ${width}`).toBeLessThanOrEqual(90);
      }
    }
  });

  test('FAQ accordions and the contact form work from the keyboard', async ({ page }) => {
    await page.goto('/faq');
    const question = page.getByRole('button', { name: 'Can I place an order?' });
    await question.focus();
    await page.keyboard.press('Enter');
    await expect(question).toHaveAttribute('aria-expanded', 'true');

    await page.goto('/assistance');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByTestId('error-summary')).toBeVisible();
    await expect(page.getByRole('textbox', { name: /Full name/ })).toBeFocused();
  });
});
