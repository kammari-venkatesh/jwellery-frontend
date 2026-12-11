/**
 * Single-use link tokens (email verification, password reset). The token arrives in the URL
 * fragment (`#token=…`, preferred: fragments are never sent to servers or written to access
 * logs) or, for compatibility, the query (`?token=…`). Pages read it once into component memory
 * and immediately replace the history entry with `cleanedPath`, so the token leaves the address
 * bar and the back stack. It is never stored, logged or sent anywhere except the confirm call.
 */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function readLinkToken({ pathname, search = '', hash = '' }) {
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  const query = new URLSearchParams(search);
  const raw = fragment.get('token') ?? query.get('token');
  if (raw === null) return { token: null, present: false, cleanedPath: null };
  query.delete('token');
  fragment.delete('token');
  const nextSearch = query.toString();
  const nextHash = fragment.toString();
  return {
    token: TOKEN_PATTERN.test(raw) ? raw : null,
    present: true,
    cleanedPath: `${pathname}${nextSearch ? `?${nextSearch}` : ''}${nextHash ? `#${nextHash}` : ''}`,
  };
}
