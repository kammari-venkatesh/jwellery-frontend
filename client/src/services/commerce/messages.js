import { HttpError, HTTP_ERROR_CODES } from '../http/index.js';

/**
 * Customer-facing wording for a failed bag, wishlist or address request. Never claims an
 * action succeeded, and never suggests local data replaced the account's.
 */
export function describeCommerceError(error, action = 'update your bag') {
  if (!(error instanceof HttpError)) return `We could not ${action} just now. Please try again.`;
  if (error.status === 409) {
    return `We could not ${action}: the quantity or limit is no longer available. Please review and try again.`;
  }
  switch (error.code) {
    case HTTP_ERROR_CODES.UNAUTHENTICATED:
      return 'Your session has ended. Please sign in again; nothing was changed.';
    case HTTP_ERROR_CODES.NOT_FOUND:
      return `We could not ${action}: this piece is no longer available.`;
    case HTTP_ERROR_CODES.SERVICE_UNAVAILABLE:
      return `Your account is temporarily unavailable, so we could not ${action}. Please try again shortly.`;
    case HTTP_ERROR_CODES.RATE_LIMITED:
      return 'Too many changes at once. Please wait a moment and try again.';
    case HTTP_ERROR_CODES.NETWORK_ERROR:
    case HTTP_ERROR_CODES.TIMEOUT:
      return `We could not reach our servers to ${action}. Check your connection and try again.`;
    default:
      return `We could not ${action} just now. Please try again.`;
  }
}
