import { useCallback, useEffect, useState } from 'react';

import { WishlistContext } from './wishlistStore.js';

const STORAGE_KEY = 'storefront:wishlist:v1';

function readStoredIds() {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v) => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function writeStoredIds(set) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // sessionStorage unavailable (private browsing / restricted): retain in-memory state
  }
}

/**
 * Storefront-wide local wishlist state (demonstration UI only — not backend account persistence).
 * Shares wishlist toggles across HomePage, ProductListingPage, and Search Results.
 */
export function WishlistProvider({ children }) {
  const [wishlistedIds, setWishlistedIds] = useState(readStoredIds);

  useEffect(() => {
    writeStoredIds(wishlistedIds);
  }, [wishlistedIds]);

  const isWishlisted = useCallback((id) => wishlistedIds.has(id), [wishlistedIds]);

  const setWishlisted = useCallback((id, next) => {
    if (!id) return;
    setWishlistedIds((prev) => {
      const has = prev.has(id);
      if (Boolean(next) === has) return prev;
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }, []);

  const clearWishlist = useCallback(() => {
    setWishlistedIds(new Set());
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        wishlistedIds,
        count: wishlistedIds.size,
        isWishlisted,
        setWishlisted,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
