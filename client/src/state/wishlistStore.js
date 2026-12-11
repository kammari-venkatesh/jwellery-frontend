import { createContext, useCallback, useContext, useState } from 'react';

/**
 * Shared wishlist (product-level): a set of product ids, no variants, prices or personal data.
 *
 * Persistence (guest): localStorage key `ayra:wishlist:v2`, envelope `{ version: 2, ids }`.
 * The Phase 09 sessionStorage key `storefront:wishlist:v1` (a bare array) is migrated once.
 */
export const WISHLIST_STORAGE_KEY = 'ayra:wishlist:v2';
export const LEGACY_WISHLIST_STORAGE_KEY = 'storefront:wishlist:v1';
export const WISHLIST_STORAGE_VERSION = 2;
export const MAX_WISHLIST_ITEMS = 200;
// Opaque public ids (Phase 16 `publicId` pattern); nothing is inferred from their spelling.
const ID_PATTERN = /^[a-z0-9]+(?:-+[a-z0-9]+)*$/;

export const WishlistContext = createContext(null);

export function isValidWishlistId(id) {
  return typeof id === 'string' && id.length <= 200 && ID_PATTERN.test(id);
}

/** Accepts the v2 envelope or the legacy bare array; anything else is an empty wishlist. */
export function parseStoredWishlist(raw) {
  try {
    const parsed = JSON.parse(raw ?? 'null');
    let source;
    if (Array.isArray(parsed)) source = parsed;
    else if (parsed && typeof parsed === 'object' && parsed.version === WISHLIST_STORAGE_VERSION) {
      source = Array.isArray(parsed.ids) ? parsed.ids : [];
    } else return [];
    return [...new Set(source.filter(isValidWishlistId))].slice(0, MAX_WISHLIST_ITEMS);
  } catch {
    return [];
  }
}

export function serializeWishlist(ids) {
  return JSON.stringify({ version: WISHLIST_STORAGE_VERSION, ids: [...ids] });
}

/**
 * Returns shared wishlist access inside StorefrontLayout, or graceful local fallback state
 * when components render standalone in isolated unit tests.
 */
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  const [fallbackIds, setFallbackIds] = useState(() => new Set());

  const fallbackIsWishlisted = useCallback((id) => fallbackIds.has(id), [fallbackIds]);
  const fallbackSetWishlisted = useCallback((id, next) => {
    if (!id) return false;
    setFallbackIds((prev) => {
      const has = prev.has(id);
      if (Boolean(next) === has) return prev;
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
    return true;
  }, []);
  const fallbackClear = useCallback(() => setFallbackIds(new Set()), []);

  if (ctx) return ctx;
  return {
    wishlistedIds: fallbackIds,
    count: fallbackIds.size,
    isWishlisted: fallbackIsWishlisted,
    setWishlisted: fallbackSetWishlisted,
    saveToWishlist: (id) => fallbackSetWishlisted(id, true),
    clearWishlist: fallbackClear,
  };
}
