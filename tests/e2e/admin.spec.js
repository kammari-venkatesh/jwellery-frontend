import AxeBuilder from '@axe-core/playwright';

import { ADMIN_URL, expect, getLoadedFontFaces, hasHorizontalOverflow, test } from './fixtures.js';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa'];

async function openNavigationIfMobile(page) {
  const openMenuBtn = page.getByRole('button', { name: 'Open navigation menu' });
  if (await openMenuBtn.isVisible().catch(() => false)) {
    await openMenuBtn.click();
  }
}

test.describe('AYRA administrator operations console', () => {
  test('renders AYRA administrator sign-in page and redirects protected routes fail-closed', async ({
    page,
  }) => {
    for (const protectedPath of [
      '',
      '/products',
      '/catalog/products',
      '/orders',
      '/reconciliation',
      '/no-such-page',
    ]) {
      await page.goto(`${ADMIN_URL}${protectedPath}`);
      await expect(page).toHaveURL(/\/admin\/login$/);
      await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();
    }

    await expect(page.getByRole('heading', { level: 1, name: 'AYRA' })).toBeVisible();
    await expect(page.getByText(/Operations Sign In/i)).toBeVisible();
    await expect(page.getByText('Public signup disabled')).toBeVisible();
    await expect(page.getByRole('link', { name: /register|sign up|create account/i })).toHaveCount(
      0,
    );

    // Obsolete Phase 00 identity must never reappear.
    await expect(page.getByText('Jewellery Admin')).toHaveCount(0);
    await expect(page.getByText(/Phase 00 · Admin foundation/i)).toHaveCount(0);

    // Recovery mode remains accessible without public account enumeration.
    await page.getByRole('button', { name: 'Forgot password?' }).click();
    await expect(page.getByRole('button', { name: 'Request Reset Link' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to Sign In' }).click();
    await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();

    expect(await hasHorizontalOverflow(page)).toBe(false);
  });

  test('validates mandatory TOTP form controls, accessibility, and browser-storage/bypass restrictions', async ({
    page,
  }) => {
    await page.goto(`${ADMIN_URL}/login`);
    const emailInput = page.getByLabel('Administrator Email');
    const passwordInput = page.getByLabel('Password', { exact: true });
    const mfaInput = page.getByLabel(/Administrator Authenticator Code/i);

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(mfaInput).toBeVisible();
    await expect(mfaInput).toHaveAttribute('inputmode', 'numeric');
    await expect(mfaInput).toHaveAttribute('maxlength', '6');
    await expect(mfaInput).toHaveAttribute(
      'placeholder',
      /6-digit TOTP required for administrator sign-in/i,
    );

    // Toggle password visibility cleanly.
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Reject non-6-digit TOTP client-side cleanly before dispatch.
    await emailInput.fill('operator@ayra.test');
    await passwordInput.fill('ExamplePassphrase15');
    await mfaInput.fill('12345');
    await page.getByRole('button', { name: 'Sign In to Operations' }).click();
    await expect(page.getByRole('alert')).toContainText(/6-digit number/i);

    // Tampering browser storage or query flags must never bypass login.
    await page.evaluate(() => {
      window.localStorage.setItem('ayra:admin:preview', 'true');
      window.sessionStorage.setItem(
        'ayra:admin:dev-preview-session',
        JSON.stringify({ administrator: { id: 'forged' } }),
      );
    });
    await page.goto(`${ADMIN_URL}/inventory?preview=1&dataMode=preview`);
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });

    const previewBtn = page.getByRole('button', { name: 'Enter Development Preview Workspace' });
    if (await previewBtn.isVisible().catch(() => false)) {
      await expect(page.getByText(/Development Preview Mode \(Non-Production\)/i)).toBeVisible();
      await expect(page.getByText(/Disabled automatically in production builds/i)).toBeVisible();
    }

    const axe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axe.violations).toEqual([]);
  });

  test('loads Marcellus and Inter after document.fonts.ready', async ({ page }) => {
    await page.goto(`${ADMIN_URL}/login`);
    // Wait for lazy LoginPage brand wordmark ([data-brand-mark]) & controls before sampling fonts.
    await expect(page.locator('[data-brand-mark]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();

    const faces = await getLoadedFontFaces(page);
    expect(faces.some((f) => f.family === 'Marcellus' && f.status === 'loaded')).toBe(true);
    expect(faces.some((f) => f.family === 'Inter' && f.status === 'loaded')).toBe(true);
  });

  test('supports responsive administrator navigation, order unavailability states, and not-found route', async ({
    page,
  }) => {
    await page.route(
      (url) => url.hostname.endsWith('.invalid'),
      (route) =>
        route.fulfill({
          status: 200,
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>',
        }),
    );
    await page.goto(`${ADMIN_URL}/login`);
    await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();
    const previewBtn = page.getByRole('button', { name: 'Enter Development Preview Workspace' });
    const hasDevPreview = (await previewBtn.count()) > 0;

    if (hasDevPreview) {
      await previewBtn.click();
    } else {
      // Production/API mode: isolate API session mock strictly to ADMIN_URL origin without
      // affecting storefront origin fixtures.
      const adminOrigin = new URL(ADMIN_URL).origin;
      await page.route(
        (url) => url.origin === adminOrigin && url.pathname.startsWith('/api/v1/'),
        async (route) => {
          const url = new URL(route.request().url());
          if (url.pathname === '/api/v1/auth/session') {
            return route.fulfill({
              json: {
                success: true,
                data: {
                  administrator: {
                    id: 'adm-e2e-nav',
                    fullName: 'E2E Navigation Operator',
                    email: 'nav-op@ayra.test',
                  },
                },
              },
            });
          }
          if (url.pathname === '/api/v1/auth/logout') {
            return route.fulfill({ json: { success: true, data: { signedOut: true } } });
          }
          if (url.pathname === '/api/v1/health') {
            return route.fulfill({ json: { success: true, data: { status: 'healthy' } } });
          }
          if (url.pathname === '/api/v1/ready') {
            return route.fulfill({
              json: { success: true, data: { status: 'ready', checks: { database: 'up' } } },
            });
          }
          return route.fulfill({
            status: 200,
            json: {
              success: true,
              data: { items: [], categories: [], collections: [] },
              meta: { page: 1, pageSize: 12, totalItems: 0, totalPages: 1, hasNextPage: false },
            },
          });
        },
      );
      await page.goto(ADMIN_URL);
    }

    await expect(
      page.getByRole('heading', { level: 1, name: 'AYRA Catalogue & Operations Overview' }),
    ).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // Navigate supported sidebar / mobile drawer destinations cleanly.
    await openNavigationIfMobile(page);
    await page.getByRole('link', { name: 'Products', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Product Management' })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);

    await openNavigationIfMobile(page);
    await page.getByRole('link', { name: 'Inventory', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/inventory$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Inventory & Stock Ledger/i }),
    ).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);

    await openNavigationIfMobile(page);
    await page.getByRole('link', { name: /Orders/i }).click();
    await expect(page).toHaveURL(/\/admin\/orders$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Orders Monitoring Queue' }),
    ).toBeVisible();
    if (hasDevPreview) {
      await expect(
        page.getByText('Transactional Commerce Storage Unavailable (HTTP 503)'),
      ).toBeVisible();
    }
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // Authenticated unknown route displays branded 404 recovery and returns to Overview.
    if (hasDevPreview) {
      // Dev preview keeps auth strictly in JS memory (no localStorage/cookie); navigate client-side
      // so preview session stays intact while testing the authenticated 404 route.
      await page.evaluate(() => {
        window.history.pushState({}, '', '/admin/no-such-page');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
    } else {
      await page.goto(`${ADMIN_URL}/no-such-page`);
    }
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('link', { name: 'Return to home' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'AYRA Catalogue & Operations Overview' }),
    ).toBeVisible();

    // Cleanly signs out back to /admin/login.
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('button', { name: 'Sign In to Operations' })).toBeVisible();
  });
});
