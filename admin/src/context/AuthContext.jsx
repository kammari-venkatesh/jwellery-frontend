import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { env } from '../config/env.js';
import { AuthContext } from '../hooks/useAuth.js';
import { apiClient, onApiUnauthorized } from '../services/apiClient.js';
import { createAuthAdapter } from '../services/adapters/authAdapter.js';

/**
 * Manages verified administrator authentication state.
 *
 * Security & concurrency guarantees:
 * - Fails closed whenever session resolution errors or omits an `administrator` object.
 * - Monotonic `authEpochRef` prevents slow/stale `getSession()` responses from overwriting newer
 *   sign-in or sign-out transitions.
 * - Subscribes to API `401 UNAUTHENTICATED` signals so expired 4-hour sessions clear immediately.
 */
export function AuthProvider({ children, adapter: customAdapter, initialSession }) {
  const adapter = useMemo(
    () =>
      customAdapter ||
      createAuthAdapter({
        mode: env.dataMode,
        isProduction: env.isProduction,
        apiClient,
      }),
    [customAdapter],
  );

  const authEpochRef = useRef(0);
  const refreshControllerRef = useRef(null);

  const [state, setState] = useState(() => {
    if (initialSession !== undefined) {
      return {
        status: initialSession ? 'authenticated' : 'unauthenticated',
        administrator: initialSession || null,
        errorReason: null,
        errorMessage: null,
      };
    }
    return {
      status: 'checking',
      administrator: null,
      errorReason: null,
      errorMessage: null,
    };
  });

  const refreshSession = useCallback(
    async (externalSignal) => {
      refreshControllerRef.current?.abort();
      const controller = new AbortController();
      refreshControllerRef.current = controller;

      const onExternalAbort = () => controller.abort();
      externalSignal?.addEventListener?.('abort', onExternalAbort, { once: true });

      const requestEpoch = ++authEpochRef.current;

      try {
        const result = await adapter.getSession({ signal: controller.signal });
        if (controller.signal.aborted || requestEpoch !== authEpochRef.current) return;

        if (result?.administrator?.id) {
          setState({
            status: 'authenticated',
            administrator: result.administrator,
            errorReason: null,
            errorMessage: null,
          });
          return;
        }

        if (result?.customer) {
          setState({
            status: 'unauthenticated',
            administrator: null,
            errorReason: 'forbidden',
            errorMessage: 'Signed-in storefront session does not grant administrator access.',
          });
          return;
        }

        setState((prev) => ({
          status: 'unauthenticated',
          administrator: null,
          errorReason: prev.errorReason,
          errorMessage: prev.errorMessage,
        }));
      } catch (error) {
        if (
          error?.name === 'AbortError' ||
          controller.signal.aborted ||
          requestEpoch !== authEpochRef.current
        ) {
          return;
        }
        const reason =
          error?.code === 'FORBIDDEN'
            ? 'forbidden'
            : error?.status === 503 || error?.code === 'SERVICE_UNAVAILABLE'
              ? 'service_unavailable'
              : 'unauthorized';
        setState({
          status: 'unauthenticated',
          administrator: null,
          errorReason: reason,
          errorMessage: error?.message || 'Unable to verify administrator session.',
        });
      } finally {
        externalSignal?.removeEventListener?.('abort', onExternalAbort);
      }
    },
    [adapter],
  );

  useEffect(() => {
    if (initialSession !== undefined) return undefined;
    const controller = new AbortController();
    Promise.resolve().then(() => refreshSession(controller.signal));
    return () => {
      controller.abort();
      refreshControllerRef.current?.abort();
    };
  }, [initialSession, refreshSession]);

  useEffect(() => {
    return onApiUnauthorized(() => {
      authEpochRef.current += 1;
      refreshControllerRef.current?.abort();
      setState({
        status: 'unauthenticated',
        administrator: null,
        errorReason: 'session_expired',
        errorMessage:
          'Your administrator session expired or was revoked. Sign in again to continue.',
      });
    });
  }, []);

  const signIn = useCallback(
    async ({ email, password, mfaCode }) => {
      refreshControllerRef.current?.abort();
      const requestEpoch = ++authEpochRef.current;

      const data = await adapter.signIn({ email, password, mfaCode });
      if (requestEpoch !== authEpochRef.current) {
        return data;
      }

      setState({
        status: 'authenticated',
        administrator: data.administrator,
        errorReason: null,
        errorMessage: null,
      });
      return data;
    },
    [adapter],
  );

  const logout = useCallback(
    async (reasonKey = null) => {
      refreshControllerRef.current?.abort();
      authEpochRef.current += 1;
      try {
        await adapter.logout();
      } catch {
        // Clear local UI state fail-closed even if revoke request errors.
      }
      const simulated = reasonKey ? adapter.getSimulatedReason?.(reasonKey) : null;
      setState({
        status: 'unauthenticated',
        administrator: null,
        errorReason: reasonKey,
        errorMessage: simulated?.message || null,
      });
    },
    [adapter],
  );

  const requestPasswordReset = useCallback(
    async (email) => adapter.requestPasswordReset({ email }),
    [adapter],
  );

  const enterDevPreview = useCallback(() => {
    refreshControllerRef.current?.abort();
    authEpochRef.current += 1;
    const data = adapter.enterDevPreviewSession();
    setState({
      status: 'authenticated',
      administrator: data.administrator,
      errorReason: null,
      errorMessage: null,
    });
    return data;
  }, [adapter]);

  const simulateAuthReason = useCallback(
    (reasonKey) => {
      if (!adapter.isPreviewCapable) return;
      refreshControllerRef.current?.abort();
      authEpochRef.current += 1;
      const simulated = adapter.getSimulatedReason?.(reasonKey);
      setState({
        status: 'unauthenticated',
        administrator: null,
        errorReason: reasonKey,
        errorMessage: simulated?.message || null,
      });
    },
    [adapter],
  );

  const clearAuthError = useCallback(() => {
    setState((prev) => ({ ...prev, errorReason: null, errorMessage: null }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      isPreviewCapable: adapter.isPreviewCapable,
      mode: adapter.mode,
      signIn,
      logout,
      requestPasswordReset,
      enterDevPreview,
      simulateAuthReason,
      clearAuthError,
      refreshSession,
    }),
    [
      state,
      adapter,
      signIn,
      logout,
      requestPasswordReset,
      enterDevPreview,
      simulateAuthReason,
      clearAuthError,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
