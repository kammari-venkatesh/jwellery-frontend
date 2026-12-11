import { expect, test } from './fixtures.js';

/**
 * Phase 10 stabilization: product links are router links. A marker on `window` survives only
 * while the document is the same, so it proves client-side navigation (no reload).
 */
const desktopOnly = (info, why) => test.skip(info.project.name !== 'desktop-1440', why);

async function markDocument(page) {
  await page.evaluate(() => {
    window.__ayraSameDocument = true;
  });
}

async function expectSameDocument(page) {
  expect(await page.evaluate(() => window.__ayraSameDocument === true)).toBe(true);
}

async function expectProduct(page, name) {
  await expect(page.getByTestId('product-detail-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
}

test.describe('Phase 10 — internal product navigation', () => {
  test('homepage, listing, search, Quick View, related and recent links never reload', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Navigation flow checked once');

    // Homepage product card.
    await page.goto('/');
    await markDocument(page);
    const homeLink = page.locator('main article a[href^="/products/"]').filter({ visible: true });
    const homeName = (await homeLink.first().textContent()).trim();
    await homeLink.first().scrollIntoViewIfNeeded();
    await homeLink.first().click();
    await expectProduct(page, homeName);
    await expectSameDocument(page);
    // The opening never replays on internal navigation back to the homepage.
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('opening-experience')).toHaveCount(0);
    await expectSameDocument(page);

    // Category grid card.
    await page.goto('/shop/rings');
    await markDocument(page);
    await page.getByRole('link', { name: 'Aurelia Solitaire Ring', exact: true }).click();
    await expectProduct(page, 'Aurelia Solitaire Ring');
    await expectSameDocument(page);

    // Related product → product (the page remounts for the new piece, at the top).
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const related = page.getByTestId('related-products').locator('article a').first();
    const relatedName = (await related.textContent()).trim();
    await related.click();
    await expectProduct(page, relatedName);
    await expectSameDocument(page);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    // Recently viewed → back to the ring.
    await page
      .getByTestId('recently-viewed')
      .getByRole('link', { name: 'Aurelia Solitaire Ring' })
      .click();
    await expectProduct(page, 'Aurelia Solitaire Ring');
    await expectSameDocument(page);

    // Search result.
    await page
      .getByRole('button', { name: 'Search', exact: true })
      .filter({ visible: true })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog.getByRole('searchbox').fill('lumiere');
    await dialog.getByRole('link', { name: /Lumière Drop Earrings/ }).click();
    await expectProduct(page, 'Lumière Drop Earrings');
    await expectSameDocument(page);

    // Quick View "View product details".
    await page.goto('/shop/rings');
    await markDocument(page);
    const firstCard = page.getByTestId('listing-grid').locator('article').first();
    const firstName = (await firstCard.locator('a').first().textContent()).trim();
    await firstCard.hover();
    await firstCard.getByRole('button', { name: /Quick view/ }).click();
    await page
      .getByRole('dialog')
      .getByRole('link', { name: /view product details/i })
      .click();
    await expectProduct(page, firstName);
    await expectSameDocument(page);
  });

  test('card links stay real links: href, new tab, keyboard; card controls do not navigate', async ({
    page,
    context,
  }, info) => {
    desktopOnly(info, 'Link semantics checked once');
    await page.goto('/shop/rings');
    const link = page.getByRole('link', { name: 'Aurelia Solitaire Ring', exact: true });
    await expect(link).toHaveAttribute('href', '/products/demo-ring-01');

    // Modifier-click opens a new tab and leaves this page where it is.
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      link.click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await popup.waitForLoadState();
    expect(new URL(popup.url()).pathname).toBe('/products/demo-ring-01');
    await popup.close();
    await expect(page).toHaveURL('/shop/rings');

    // Wishlist and Quick View are siblings of the link, not inside it: no navigation.
    const card = page.getByTestId('listing-grid').locator('article').first();
    await card.hover();
    await card.getByRole('button', { name: /wishlist/i }).click();
    await expect(page).toHaveURL('/shop/rings');
    await card.getByRole('button', { name: /Quick view/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL('/shop/rings');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await card.locator('a button, button a').count()).toBe(0);

    // Keyboard: Enter on the focused link navigates in-app.
    await markDocument(page);
    await link.focus();
    await page.keyboard.press('Enter');
    await expectProduct(page, 'Aurelia Solitaire Ring');
    await expectSameDocument(page);
  });

  test('back from a product restores the filtered listing and its scroll position; bag survives', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Restoration checked once');
    await page.goto('/shop?sort=price-asc');
    await markDocument(page);
    const cards = page.getByTestId('listing-grid').locator('article');
    const target = cards.nth(9).locator('a').first();
    await target.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 120);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400);
    // The wheel step lands asynchronously: record the position only once it has settled, so the
    // exact restoration check below compares against where the page really was.
    let settled = -1;
    await expect
      .poll(async () => {
        const previous = settled;
        await page.waitForTimeout(100);
        settled = await page.evaluate(() => window.scrollY);
        return settled === previous;
      })
      .toBe(true);
    const before = settled;
    const name = (await target.textContent()).trim();

    await target.click();
    await expectProduct(page, name);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await page.goBack();
    await expect(page).toHaveURL('/shop?sort=price-asc');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
    await expectSameDocument(page);

    // Bag state persists across internal navigation (same document, same provider).
    await page.goto('/products/demo-ring-01?variant=demo-ring-01--yellow-gold--12');
    await markDocument(page);
    const addToBag = page.getByTestId('add-to-bag');
    await addToBag.click();
    await expect(page.getByTestId('bag-confirmation')).toBeVisible();
    const bagBadge = page.getByRole('button', { name: 'Bag, 1 items' }).filter({ visible: true });
    await expect(bagBadge).toBeVisible();
    await page
      .getByRole('navigation', { name: /breadcrumb/i })
      .getByRole('link', { name: 'Rings' })
      .click();
    await expect(page.getByTestId('product-listing-page')).toBeVisible();
    await expectSameDocument(page);
    await expect(bagBadge).toBeVisible();
  });
});

test.describe('Phase 10 — opening never replays on internal navigation', () => {
  test.use({ openingIntro: true });

  test('landing on a product page, then going home in-app, shows no opening', async ({
    page,
  }, info) => {
    desktopOnly(info, 'Opening decision checked once');
    await page.goto('/products/demo-ring-01');
    await expect(page.getByTestId('product-detail-page')).toBeVisible();
    await markDocument(page);
    await page.getByTestId('site-header').locator('a[href="/"]').first().click();
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('opening-experience')).toHaveCount(0);
    await expectSameDocument(page);
  });
});
