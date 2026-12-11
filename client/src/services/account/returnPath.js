/**
 * Post-sign-in destinations. Only same-origin, path-absolute storefront routes are accepted;
 * anything else (absolute URLs, protocol-relative `//host`, backslashes, control characters,
 * auth screens that would loop) falls back to the account overview. Prevents open redirects.
 */
export const DEFAULT_RETURN_PATH = '/account';
const AUTH_PATHS = [
  '/account/sign-in',
  '/account/register',
  '/account/forgot-password',
  '/account/reset-password',
  '/account/verify-email',
];

export function safeReturnPath(value, fallback = DEFAULT_RETURN_PATH) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  let url;
  try {
    url = new URL(value, 'https://storefront.invalid');
  } catch {
    return fallback;
  }
  if (url.origin !== 'https://storefront.invalid') return fallback;
  if (AUTH_PATHS.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) {
    return fallback;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

/** `/account/sign-in?returnTo=…` for a protected location (only when it is a safe path). */
export function signInPath(location, extra = {}) {
  const params = new URLSearchParams();
  const target = location ? `${location.pathname}${location.search ?? ''}` : '';
  const safe = safeReturnPath(target, '');
  if (safe && safe !== DEFAULT_RETURN_PATH) params.set('returnTo', safe);
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  const query = params.toString();
  return `/account/sign-in${query ? `?${query}` : ''}`;
}
