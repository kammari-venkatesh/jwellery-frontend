/**
 * Visual review captures (not assertions). Runs only with CAPTURE=1:
 *   CAPTURE=1 npx playwright test design-system.capture --project=desktop-1440
 * Output: artifacts/design-system/ (git-ignored).
 */
import { expect, test } from './fixtures.js';

const OUT = 'artifacts/design-system';
const SECTIONS = [
  'brand',
  'colour',
  'semantic',
  'typography',
  'buttons',
  'icon-buttons',
  'forms',
  'product-cards',
  'category-cards',
  'collection-cards',
  'variants',
  'overlays',
  'loading',
  'empty',
  'feedback',
  'motion-tokens',
  'text-reveal',
  'image-reveal',
  'stagger',
  'video',
];
// Element captures taller than the viewport would show the sticky toolbar over them.
const STATIC_TOOLBAR = '[data-ds-toolbar] { position: static !important; }';
const VIEWPORTS = { mobile: 390, tablet: 768, desktop: 1440 };

test.skip(process.env.CAPTURE !== '1', 'Set CAPTURE=1 to capture review screenshots.');
test.use({ reducedMotion: 'reduce' }); // final states, deterministic frames

for (const [name, width] of Object.entries(VIEWPORTS)) {
  test(`capture ${name}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-1440');
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: name === 'mobile' ? 844 : 1000 });
    await page.goto('/design-system');
    await expect(page.locator('[data-ds-section]')).toHaveCount(27);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${OUT}/${name}-00-top.png` });
    await page
      .getByTestId('type-specimen')
      .screenshot({ path: `${OUT}/${name}-type-specimen.png`, style: STATIC_TOOLBAR });
    if (name === 'desktop') {
      await page.screenshot({ path: `${OUT}/desktop-00-overview-full.png`, fullPage: true });
    }
    const list =
      name === 'desktop'
        ? SECTIONS
        : ['typography', 'buttons', 'forms', 'product-cards', 'overlays', 'video'];
    for (const id of list) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await section.screenshot({ path: `${OUT}/${name}-${id}.png`, style: STATIC_TOOLBAR });
    }
    // Overlay states
    await page.locator('#overlays').getByRole('button', { name: 'Open modal' }).click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${OUT}/${name}-modal-open.png` });
    await page.keyboard.press('Escape');
    await page.locator('#overlays').getByRole('button', { name: 'Open drawer' }).click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${OUT}/${name}-drawer-open.png` });
    await page.keyboard.press('Escape');
    // Form focus + error states
    const email = page.locator('#forms').getByRole('textbox', { name: 'Email' });
    await email.fill('wrong');
    await email.focus();
    await page
      .locator('#forms')
      .screenshot({ path: `${OUT}/${name}-forms-error-focus.png`, style: STATIC_TOOLBAR });
  });
}

test('capture product hover and focus states', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440');
  await page.goto('/design-system');
  const section = page.locator('#product-cards');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('article').first().locator('h3').hover();
  await page.waitForTimeout(400);
  await section.screenshot({ path: `${OUT}/desktop-product-hover.png` });
  await page.keyboard.press('Tab');
  await section.getByRole('button', { name: /Add Aurelia/ }).focus();
  await section.screenshot({ path: `${OUT}/desktop-product-focus.png` });
});

/* Short screen recording of the motion demos with full motion (WebM, 1280×800). */
test('record motion demos', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop-1440');
  test.setTimeout(120_000);
  const size = { width: 1280, height: 800 };
  const context = await browser.newContext({
    baseURL,
    viewport: size,
    reducedMotion: 'no-preference',
    recordVideo: { dir: 'test-results/motion-recording', size },
  });
  const page = await context.newPage();
  await page.goto('/design-system');
  await page.evaluate(() => document.fonts.ready);
  for (const id of ['text-reveal', 'image-reveal', 'stagger', 'parallax']) {
    await page
      .locator(`#${id}`)
      .evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    await page.waitForTimeout(1800);
  }
  await page.getByRole('button', { name: 'Replay all' }).click();
  await page.locator('#text-reveal').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(1800);
  const overlays = page.locator('#overlays');
  await overlays.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await overlays.getByRole('button', { name: 'Open modal' }).click();
  await page.waitForTimeout(1000);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  await overlays.getByRole('button', { name: 'Open drawer' }).click();
  await page.waitForTimeout(1000);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  const video = page.video();
  await context.close();
  await video.saveAs(`${OUT}/motion-demos.webm`);
});
