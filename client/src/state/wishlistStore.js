import { createContext, useCallback, useContext, useState } from 'react';

export const WishlistContext = createContext(null);

/**
 * Returns shared wishlist access inside StorefrontLayout, or graceful local fallback state
 * when components render standalone in isolated unit tests.
 */
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  const [fallbackIds, setFallbackIds] = useState(() => new Set());

  const fallbackIsWishlisted = useCallback((id) => fallbackIds.has(id), [fallbackIds]);
  const fallbackSetWishlisted = useCallback((id, next) => {
    if (!id) return;
    setFallbackIds((prev) => {
      const has = prev.has(id);
      if (Boolean(next) === has) return prev;
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }, []);
  const fallbackClear = useCallback(() => setFallbackIds(new Set()), []);

  if (ctx) return ctx;
  return {
    wishlistedIds: fallbackIds,
    count: fallbackIds.size,
    isWishlisted: fallbackIsWishlisted,
    setWishlisted: fallbackSetWishlisted,
    clearWishlist: fallbackClear,
  };
}
