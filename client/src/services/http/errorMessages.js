import { HTTP_ERROR_CODES, HttpError } from './httpClient.js';

/**
 * Customer-facing copy for API failures. Raw server messages, stack traces and database errors
 * are never shown; the request ID is offered only for unexpected server errors.
 */
export function describeHttpError(error, overrides = {}) {
  const code = error instanceof HttpError ? error.code : HTTP_ERROR_CODES.NETWORK_ERROR;
  if (overrides[code]) return { code, message: overrides[code] };
  switch (code) {
    case HTTP_ERROR_CODES.NETWORK_ERROR:
      return {
        code,
        message: 'We could not reach our servers. Check your connection and try again.',
        retry: true,
      };
    case HTTP_ERROR_CODES.TIMEOUT:
      return {
        code,
        message: 'This is taking longer than expected. Please try again.',
        retry: true,
      };
    case HTTP_ERROR_CODES.RATE_LIMITED:
      return {
        code,
        message:
          error.retryAfter && error.retryAfter <= 3600
            ? `Too many attempts. Please wait about ${Math.ceil(error.retryAfter / 60)} minute(s) and try again.`
            : 'Too many attempts. Please wait a few minutes and try again.',
      };
    case HTTP_ERROR_CODES.SERVICE_UNAVAILABLE:
      return {
        code,
        message: 'Accounts are temporarily unavailable. Please try again shortly.',
        retry: true,
      };
    case HTTP_ERROR_CODES.UNAUTHENTICATED:
      return { code, message: 'Your session has ended. Please sign in again.' };
    case HTTP_ERROR_CODES.FORBIDDEN:
      return { code, message: 'This action is not available for your account.' };
    case HTTP_ERROR_CODES.CSRF_REJECTED:
    case HTTP_ERROR_CODES.CORS_REJECTED:
      return {
        code,
        message: 'This request could not be verified. Reload the page and try again.',
      };
    case HTTP_ERROR_CODES.VALIDATION_ERROR:
      return { code, message: 'Please check the highlighted fields.' };
    default:
      return {
        code,
        message: 'Something went wrong on our side. Nothing was changed. Please try again.',
        reference: error?.requestId,
        retry: true,
      };
  }
}
