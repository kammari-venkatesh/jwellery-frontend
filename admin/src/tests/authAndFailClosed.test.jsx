import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { resolveAdminEnv } from '../config/env.js';
import { createAuthAdapter } from '../services/adapters/authAdapter.js';

import { renderRoute } from './renderWithRouter.jsx';

describe('admin authentication & production fail-closed guardrails', () => {
  it('forces API mode and disables preview mode in production builds', () => {
    const prodEnv = resolveAdminEnv({
      PROD: true,
      DEV: false,
      VITE_ADMIN_DATA_MODE: 'preview',
    });
    expect(prodEnv.isProduction).toBe(true);
    expect(prodEnv.dataMode).toBe('api');
    expect(prodEnv.allowDevPreview).toBe(false);

    const adapter = createAuthAdapter({
      mode: 'preview',
      isProduction: true,
      apiClient: { get: vi.fn(), request: vi.fn() },
    });
    expect(adapter.mode).toBe('api');
    expect(adapter.isPreviewCapable).toBe(false);
    expect(() => adapter.enterDevPreviewSession()).toThrow(/strictly disabled in production/i);
  });

  it('redirects protected routes to /login when unauthenticated (fail-closed)', async () => {
    const { router } = renderRoute('/catalog/products', { initialSession: null });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(
      await screen.findByRole('button', { name: 'Sign In to Operations' }),
    ).toBeInTheDocument();
  });

  it('fails closed when server returns a customer session instead of administrator', async () => {
    const apiClient = {
      get: vi
        .fn()
        .mockResolvedValue({ data: { customer: { id: 'cust-1', email: 'c@example.com' } } }),
      request: vi.fn(),
    };
    const authAdapter = createAuthAdapter({ mode: 'api', isProduction: true, apiClient });

    const { router } = renderRoute('/', { initialSession: undefined, authAdapter });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/administrator access/i);
  });

  it('supports invalid credentials feedback and password reset without public signup', async () => {
    const user = userEvent.setup();
    const apiClient = {
      get: vi.fn().mockResolvedValue({ data: { customer: null } }),
      request: vi.fn().mockRejectedValue({ message: 'Invalid credentials or missing MFA factor.' }),
    };
    const authAdapter = createAuthAdapter({ mode: 'api', isProduction: true, apiClient });

    renderRoute('/login', { initialSession: null, authAdapter });

    await user.type(await screen.findByLabelText('Administrator Email'), 'op@ayra.test');
    await user.type(screen.getByLabelText('Password'), 'wrong-passphrase-15chars');
    await user.click(screen.getByRole('button', { name: 'Sign In to Operations' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid credentials/i);
    expect(
      screen.queryByRole('link', { name: /register|create account|sign up/i }),
    ).not.toBeInTheDocument();

    apiClient.request.mockResolvedValueOnce({ data: { accepted: true } });
    await user.click(screen.getByRole('button', { name: 'Forgot password?' }));
    await user.click(screen.getByRole('button', { name: 'Request Reset Link' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/recovery instructions/i);
  });

  it('ignores URL query params, localStorage, and sessionStorage tampering on protected routes', async () => {
    window.localStorage.setItem('ayra:admin:preview', 'true');
    window.sessionStorage.setItem(
      'ayra:admin:dev-preview-session',
      '{"administrator":{"id":"fake"}}',
    );

    const { router } = renderRoute('/catalog/inventory?preview=1&dataMode=preview', {
      initialSession: null,
    });
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });

    const previewAdapter = createAuthAdapter({ mode: 'preview', isProduction: false });
    previewAdapter.enterDevPreviewSession();
    expect(window.localStorage.length).toBe(1);
    expect(window.sessionStorage.length).toBe(1);

    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('prevents slow stale getSession responses from overwriting a newer sign-in', async () => {
    const user = userEvent.setup();
    let resolveSlowSession;
    const slowSessionPromise = new Promise((resolve) => {
      resolveSlowSession = resolve;
    });

    const apiClient = {
      get: vi.fn().mockReturnValue(slowSessionPromise),
      request: vi.fn().mockResolvedValue({
        data: {
          administrator: {
            id: 'admin-live-1',
            fullName: 'Live Admin',
            email: 'admin@ayra.test',
          },
        },
      }),
    };
    const authAdapter = createAuthAdapter({ mode: 'api', isProduction: true, apiClient });

    const { router } = renderRoute('/login', { initialSession: undefined, authAdapter });

    await user.type(await screen.findByLabelText('Administrator Email'), 'admin@ayra.test');
    await user.type(screen.getByLabelText('Password'), 'valid-passphrase-15chars');
    await user.type(screen.getByLabelText(/Authenticator Code/i), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign In to Operations' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });

    // Resolve slow anonymous session check AFTER sign-in has completed cleanly.
    resolveSlowSession({ data: { customer: null } });
    await Promise.resolve();
    expect(router.state.location.pathname).toBe('/');
    expect(apiClient.request).toHaveBeenCalledWith(
      '/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: {
          email: 'admin@ayra.test',
          password: 'valid-passphrase-15chars',
          mfaCode: '123456',
        },
      }),
    );
  });
});
