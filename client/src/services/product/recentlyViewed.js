/**
 * Recently viewed pieces: product IDs only, in sessionStorage, most recent first.
 * No personal data, no analytics, nothing sent anywhere. Storage failures degrade to "empty".
 */
export const RECENTLY_VIEWED_KEY = 'ayra:recently-viewed:v1';
export const RECENTLY_VIEWED_LIMIT = 8;

// Opaque public ids (Phase 16 `publicId` pattern); nothing is inferred from their spelling.
const ID_PATTERN = /^[a-z0-9]+(?:-+[a-z0-9]+)*$/;

function storage() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function readRecentlyViewed() {
  const store = storage();
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(RECENTLY_VIEWED_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id) => typeof id === 'string' && ID_PATTERN.test(id)))].slice(
      0,
      RECENTLY_VIEWED_LIMIT,
    );
  } catch {
    return [];
  }
}

/** Pure: moves `id` to the front, dedupes and caps the history. */
export function pushRecentlyViewed(ids, id, limit = RECENTLY_VIEWED_LIMIT) {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) return ids;
  return [id, ...ids.filter((existing) => existing !== id)].slice(0, limit);
}

export function recordRecentlyViewed(id) {
  const next = pushRecentlyViewed(readRecentlyViewed(), id);
  const store = storage();
  try {
    store?.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the history simply is not kept.
  }
  return next;
}

/** Resolves stored IDs to catalogue products, skipping the current piece and unknown IDs. */
export function resolveRecentlyViewed(ids, { excludeId, getProduct, limit = 4 }) {
  return ids
    .filter((id) => id !== excludeId)
    .map((id) => getProduct(id))
    .filter(Boolean)
    .slice(0, limit);
}

/** Forgets the history (Phase 20B: a signed-in customer's browsing must not reach the next person). */
export function clearRecentlyViewed() {
  try {
    storage()?.removeItem(RECENTLY_VIEWED_KEY);
  } catch {
    // Storage blocked: nothing was kept.
  }
}
