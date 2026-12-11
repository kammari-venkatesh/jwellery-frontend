import { ERROR_CODES } from '@jewellery/shared/constants';
import { ApiClientError } from '@jewellery/shared/api';

const PREVIEW_SIMULATED_REASONS = {
  session_expired: {
    code: 'UNAUTHENTICATED',
    message:
      'Your previous administrator session timed out after 4 hours. Sign in again to resume.',
  },
  account_unavailable: {
    code: 'INVALID_CREDENTIALS',
    message: 'This administrator account is currently disabled or unverified.',
  },
  unauthorized: {
    code: 'UNAUTHENTICATED',
    message: 'Administrator authentication is required to open workspace routes.',
  },
  forbidden: {
    code: 'FORBIDDEN',
    message: 'Your signed-in session does not hold administrator access on this origin.',
  },
  service_unavailable: {
    code: ERROR_CODES.SERVICE_UNAVAILABLE,
    message: 'Authentication service is temporarily unavailable. Retry once the API connects.',
  },
};

/**
 * Creates the Phase 15 Administrator Authentication adapter.
 *
 * Security invariants enforced here:
 * - Whenever `isProduction` is true, any preview session check or shortcut throws / resolves
 *   unauthenticated cleanly so production builds always fail closed.
 * - Never stores authentication tokens or preview sessions in `localStorage` or `sessionStorage`.
 * - Relies exclusively on Phase 15 HttpOnly cookies (`credentials: 'same-origin'`) and exact origin checks.
 * - Never embeds default credentials or public registration.
 */
export function createAuthAdapter({ mode = 'api', isProduction = true, apiClient } = {}) {
  const effectiveMode = isProduction ? 'api' : mode;
  const canUsePreview = !isProduction && effectiveMode === 'preview';

  // Strictly in-memory preview state for offline dev UI review only (never localStorage/sessionStorage).
  let memoryPreviewAdmin = null;

  return {
    mode: effectiveMode,
    isPreviewCapable: canUsePreview,

    async getSession({ signal } = {}) {
      if (import.meta.env.DEV && canUsePreview) {
        return memoryPreviewAdmin ? { administrator: memoryPreviewAdmin } : { customer: null };
      }

      if (!apiClient) {
        throw new ApiClientError({
          message: 'API client unavailable; administrator session cannot be verified.',
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
        });
      }

      const payload = await apiClient.get('/auth/session', { signal });
      return payload.data;
    },

    async signIn({ email, password, mfaCode }, { signal } = {}) {
      if (import.meta.env.DEV && canUsePreview) {
        if (!email || !password) {
          throw new ApiClientError({
            message: 'Email and password are required.',
            status: 400,
            code: ERROR_CODES.VALIDATION_ERROR,
          });
        }
        throw new ApiClientError({
          message:
            'No live credentials exist in offline preview mode. Use "Enter Development Preview Workspace" or connect the Phase 15 backend.',
          status: 401,
          code: 'INVALID_CREDENTIALS',
        });
      }

      const cleanMfa = String(mfaCode ?? '').trim();
      const body = cleanMfa ? { email, password, mfaCode: cleanMfa } : { email, password };

      const payload = await apiClient.request('/auth/login', {
        method: 'POST',
        body,
        signal,
      });

      if (!payload?.data?.administrator) {
        throw new ApiClientError({
          message: 'Signed-in account does not hold administrator access on this origin.',
          status: 403,
          code: 'FORBIDDEN',
        });
      }

      return payload.data;
    },

    async logout({ signal } = {}) {
      if (import.meta.env.DEV && canUsePreview) {
        memoryPreviewAdmin = null;
        return { signedOut: true };
      }

      const payload = await apiClient.request('/auth/logout', { method: 'POST', signal });
      return payload.data;
    },

    async requestPasswordReset({ email }, { signal } = {}) {
      if (import.meta.env.DEV && canUsePreview) {
        return {
          accepted: true,
          previewNotice:
            'Preview only: Phase 15 emits generic non-enumerating recovery instructions when an email provider is configured.',
        };
      }

      const payload = await apiClient.request('/auth/password-reset', {
        method: 'POST',
        body: { email },
        signal,
      });
      return payload.data;
    },

    enterDevPreviewSession() {
      if (!import.meta.env.DEV || !canUsePreview) {
        throw new Error('Development preview authentication is strictly disabled in production.');
      }
      memoryPreviewAdmin = {
        id: 'dev-preview-operator',
        fullName: 'Operations Preview',
        email: 'preview@ayra.local',
        mobile: null,
        emailVerified: false,
        createdAt: new Date().toISOString(),
        isSimulatedPreview: true,
      };
      return { administrator: memoryPreviewAdmin };
    },

    getSimulatedReason(reasonKey) {
      if (!import.meta.env.DEV || !canUsePreview) return null;
      return PREVIEW_SIMULATED_REASONS[reasonKey] || null;
    },
  };
}
