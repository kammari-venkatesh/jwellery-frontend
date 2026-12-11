/* global fetch -- Node 22 test runner */
import { randomUUID } from 'node:crypto';

import process from 'node:process';

import { expect, test } from '@playwright/test';

/**
 * Phase 19A review captures against the LIVE harness (fictional `@example.test` addresses only;
 * password fields stay masked). Screenshots go to artifacts/phase19a/screenshots; each test's
 * video is kept in artifacts/phase19a/recordings.
 */
const CONTROL = `http://127.0.0.1:${process.env.AYRA_LIVE_CONTROL_PORT}`;
const SHOTS = '../artifacts/phase19a/screenshots';
const PASSWORD = 'live fixture passphrase 1';

async function token(email, kind) {
  await expect
    .poll(async () => (await fetch(`${CONTROL}/token?email=${email}&kind=${kind}`)).status)
    .toBe(200);
  return (await (await fetch(`${CONTROL}/token?email=${email}&kind=${kind}`)).json()).token;
}

const shot = (page, name) =>
  page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png`, fullPage: false });

test('recording 1 — register, verification required, verify email', async ({ page }) => {
  const email = `review-${randomUUID().slice(0, 6)}@example.test`;
  await page.goto('/account/register');
  await shot(page, '01-register');
  await page.getByRole('textbox', { name: /Full name/ }).fill('Review Customer');
  await page.getByRole('textbox', { name: /Email/ }).fill(email);
  await page.getByLabel(/^Password/).fill('short');
  await page.getByRole('button', { name: 'Create Account' }).click();
  await shot(page, '02-register-validation');
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByLabel(/^Confirm password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page.getByTestId('verification-required')).toBeVisible();
  await shot(page, '03-verification-required');
  await page.goto(`/account/verify-email#token=${await token(email, 'verification')}`);
  await expect(page).toHaveURL(/verify-email$/);
  await shot(page, '04-verify-email');
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Verify Email' }).click();
  await expect(page.getByTestId('verified')).toBeVisible();
  await shot(page, '05-verified');
});

test('recording 2 — sign in, account, profile, sign out', async ({ page }) => {
  const email = `review-${randomUUID().slice(0, 6)}@example.test`;
  await page.goto('/account/register');
  await page.getByRole('textbox', { name: /Full name/ }).fill('Review Customer');
  await page.getByRole('textbox', { name: /Email/ }).fill(email);
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByLabel(/^Confirm password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await page.goto(`/account/verify-email#token=${await token(email, 'verification')}`);
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Verify Email' }).click();
  await expect(page.getByTestId('verified')).toBeVisible();

  await page.goto('/account/profile');
  await expect(page).toHaveURL(/returnTo/);
  await shot(page, '06-sign-in');
  await page.getByRole('textbox', { name: /Email/ }).fill(email);
  await page.getByLabel(/^Password/).fill('wrong passphrase value');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByTestId('signIn-error')).toBeVisible();
  await shot(page, '07-sign-in-error');
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByRole('textbox', { name: /Full name/ })).toBeVisible();
  await page.getByRole('textbox', { name: /Mobile/ }).fill('98765 43210');
  await page.getByRole('button', { name: 'Save Profile' }).click();
  await expect(page.getByTestId('profile-saved')).toBeVisible();
  await shot(page, '08-profile-saved');
  await page
    .getByRole('navigation', { name: 'Account' })
    .getByRole('link', { name: 'Overview' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your Account.' })).toBeVisible();
  await shot(page, '09-account-overview');
  await page
    .getByRole('navigation', { name: 'Account' })
    .getByRole('link', { name: 'Addresses' })
    .click();
  await expect(page.getByTestId('addresses-empty')).toBeVisible();
  await shot(page, '10-addresses-empty');
  await page.getByRole('button', { name: 'Sign Out' }).click();
  await expect(page.getByTestId('signed-out')).toBeVisible();
  await shot(page, '11-signed-out');
});

test('recording 3 — forgot and reset password', async ({ page }) => {
  await page.goto('/account/forgot-password');
  await page
    .getByRole('textbox', { name: /Email/ })
    .fill(`review-${randomUUID().slice(0, 6)}@example.test`);
  await page.getByRole('button', { name: 'Request Reset Link' }).click();
  await expect(page.getByTestId('reset-requested')).toBeVisible();
  await shot(page, '12-reset-requested');
  await page.goto(`/account/reset-password#token=${'x'.repeat(43)}`);
  await page.getByLabel(/^New password/).fill('a new review passphrase');
  await page.getByLabel(/^Confirm new password/).fill('a new review passphrase');
  await page.getByRole('button', { name: 'Reset Password' }).click();
  await expect(page.getByTestId('reset-link-unusable')).toBeVisible();
  await shot(page, '13-reset-link-unusable');
  // Footer copy (the homepage opening intro is out of scope for these captures).
  await page.goto('/account/sign-in');
  await page.locator('footer').scrollIntoViewIfNeeded();
  await shot(page, '14-footer');
});
