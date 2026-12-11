import { createContext, useContext } from 'react';

/**
 * Customer authentication state (Phase 19A). One provider (`AuthProvider`) in the storefront
 * shell; the backend session endpoint is the only source of truth. Nothing about the session is
 * stored in Web Storage or readable cookies: the HttpOnly session cookie is managed by the API.
 *
 * status:
 * - `unknown`     restoring (first request in flight); protected content must not render yet.
 * - `signed-in`   `customer` is the public profile `{ id, fullName, email, mobile, emailVerified,
 *                 createdAt }` from the API.
 * - `signed-out`  no customer session (`expired: true` when a session ended while in use).
 * - `unavailable` the session could not be checked (network, timeout, 5xx); guest browsing and
 *                 checkout continue, account pages offer a retry.
 *
 * An administrator session (`{ administrator }`) never counts as a customer session.
 */
export const AUTH_STATUS = Object.freeze({
  UNKNOWN: 'unknown',
  SIGNED_IN: 'signed-in',
  SIGNED_OUT: 'signed-out',
  UNAVAILABLE: 'unavailable',
});

export const AUTH_CHANNEL = 'ayra-auth';

export const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider.');
  return ctx;
}

/** For components that can render outside the storefront shell (isolated header tests). */
export function useOptionalAuth() {
  return useContext(AuthContext);
}

/** First name for greetings and accessible labels; never invents a name. */
export function firstName(customer) {
  const name = customer?.fullName?.trim();
  return name ? name.split(/\s+/)[0] : '';
}
