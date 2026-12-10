import { ADMIN_URL, expect, getLoadedFontFaces, hasHorizontalOverflow, test } from './fixtures.js';

test.describe('admin foundation', () => {
  test('loads independently of the storefront', async ({ page }) => {
    await page.goto(ADMIN_URL);

    await expect(page.getByRole('heading', { level: 1, name: 'Jewellery Admin' })).toBeVisible();
    await expect(page.getByText('Phase 00 · Admin foundation')).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'System status' }).getByText('Available'),
    ).toHaveCount(2);
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });

  test('uses the shared fonts', async ({ page }) => {
    await page.goto(ADMIN_URL);
    const faces = await getLoadedFontFaces(page);

    expect(faces.some((f) => f.family === 'Marcellus' && f.status === 'loaded')).toBe(true);
    expect(faces.some((f) => f.family === 'Inter' && f.status === 'loaded')).toBe(true);
  });

  test('shows the not-found state for unknown routes', async ({ page }) => {
    await page.goto(`${ADMIN_URL}/no-such-page`);

    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Return to home' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Jewellery Admin' })).toBeVisible();
  });
});
