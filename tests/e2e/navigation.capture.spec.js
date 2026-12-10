/**
 * Phase 02 visual review captures and recordings (not assertions). Runs only with CAPTURE=1:
 *   CAPTURE=1 npx playwright test navigation.capture --project=desktop-1440
 * Output: artifacts/navigation/ (git-ignored).
 */
import { addScrollRoom, expect, test } from './fixtures.js';

const OUT = 'artifacts/navigation';

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture review screenshots.');
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== 'desktop-1440', 'Captures run once, in the desktop project.');
});

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

test('desktop header and states', async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await settle(page);
    await page.screenshot({
      path: `${OUT}/desktop-${width}-header.png`,
      clip: { x: 0, y: 0, width, height: 420 },
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await settle(page);
  await page.getByRole('button', { name: 'Rings', exact: true }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/desktop-1440-mega-rings.png` });
  await page.getByRole('button', { name: 'Collections', exact: true }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/desktop-1440-mega-collections.png` });
  await page.keyboard.press('Escape');
  await addScrollRoom(page);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(900);
  await page.screenshot({
    path: `${OUT}/desktop-1440-sticky-compact.png`,
    clip: { x: 0, y: 0, width: 1440, height: 300 },
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Search', exact: true }).first().click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/desktop-1440-search-idle.png` });
  await page.getByRole('searchbox').fill('gold');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/desktop-1440-search-results.png` });
  await page.getByRole('searchbox').fill('zzzz');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/desktop-1440-search-empty.png` });
});

test('mobile and tablet header and drawer', async ({ page }) => {
  test.setTimeout(90_000);
  for (const [name, width, height] of [
    ['mobile-320', 320, 640],
    ['mobile-390', 390, 844],
    ['mobile-480', 480, 900],
    ['tablet-768', 768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await settle(page);
    await page.screenshot({ path: `${OUT}/${name}-header.png` });
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${name}-drawer.png` });
    await page
      .getByRole('dialog', { name: 'Menu' })
      .getByRole('button', { name: 'Rings', exact: true })
      .click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/${name}-drawer-rings.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    if (name === 'mobile-390') {
      await page.getByRole('button', { name: 'Search', exact: true }).click();
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${name}-search.png` });
      await page.getByRole('searchbox').fill('ring');
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}/${name}-search-results.png` });
      await page.keyboard.press('Escape');
    }
  }
});

/** Short full-motion recordings of the header interactions (WebM). */
async function record(browser, baseURL, viewport, name, script) {
  const context = await browser.newContext({
    baseURL,
    viewport,
    reducedMotion: 'no-preference',
    recordVideo: { dir: 'test-results/navigation-recording', size: viewport },
  });
  const page = await context.newPage();
  await page.goto('/');
  await settle(page);
  await script(page);
  const video = page.video();
  await context.close();
  await video.saveAs(`${OUT}/${name}.webm`);
}

test('record interactions', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const desktop = { width: 1280, height: 800 };
  await record(browser, baseURL, desktop, 'mega-menu', async (page) => {
    const rings = page.getByRole('button', { name: 'Rings', exact: true });
    await rings.hover();
    await page.waitForTimeout(1400);
    await page.getByRole('button', { name: 'Necklaces', exact: true }).hover();
    await page.waitForTimeout(1400);
    await page.getByRole('button', { name: 'Collections', exact: true }).hover();
    await page.waitForTimeout(1400);
    await page.mouse.move(640, 760, { steps: 12 });
    await page.waitForTimeout(1200);
  });
  await record(browser, baseURL, desktop, 'sticky-header', async (page) => {
    await addScrollRoom(page);
    for (let i = 0; i < 8; i += 1) {
      await page.mouse.wheel(0, 60);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1000);
    for (let i = 0; i < 8; i += 1) {
      await page.mouse.wheel(0, -60);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1000);
  });
  await record(browser, baseURL, desktop, 'search-overlay', async (page) => {
    await page.getByRole('button', { name: 'Search', exact: true }).first().click();
    await page.waitForTimeout(900);
    await page.keyboard.type('gold ring', { delay: 120 });
    await page.waitForTimeout(1000);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
  });
  await record(browser, baseURL, { width: 390, height: 844 }, 'mobile-drawer', async (page) => {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.waitForTimeout(1200);
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await drawer.getByRole('button', { name: 'Rings', exact: true }).click();
    await page.waitForTimeout(1000);
    await drawer.getByRole('button', { name: 'Rings', exact: true }).click();
    await page.waitForTimeout(700);
    await drawer.getByRole('button', { name: 'Necklaces', exact: true }).click();
    await page.waitForTimeout(1000);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
  });
  expect(true).toBe(true);
});
