import { createApiClient } from '@jewellery/shared/api';

import { env } from '../config/env.js';

export const ADMIN_SESSION_HEADER = 'X-Ayra-Session';

const baseClient = createApiClient({
  baseUrl: env.apiBaseUrl,
  defaultHeaders: { [ADMIN_SESSION_HEADER]: 'admin' },
});

const unauthorizedListeners = new Set();

/** Registers a callback fired whenever an API call fails with 401 UNAUTHENTICATED. */
export function onApiUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/**
 * Wraps the shared API client cleanly so protected endpoints returning 401 notify
 * AuthContext immediately and prevent stale administrator views from lingering after expiry.
 */
export const apiClient = {
  async request(path, options) {
    try {
      return await baseClient.request(path, options);
    } catch (error) {
      if (
        error?.status === 401 &&
        error?.code === 'UNAUTHENTICATED' &&
        !String(path).startsWith('/auth/login')
      ) {
        unauthorizedListeners.forEach((fn) => fn(error));
      }
      throw error;
    }
  },
  get(path, options) {
    return this.request(path, { ...options, method: 'GET' });
  },
  post(path, body, options) {
    return this.request(path, { ...options, method: 'POST', body });
  },
  patch(path, body, options) {
    return this.request(path, { ...options, method: 'PATCH', body });
  },
};
