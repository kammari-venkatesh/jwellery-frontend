import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAccountResource } from '../hooks/useAccountResource.js';
import { rememberProductRefs } from '../services/catalogue/productRefs.js';
import {
  carryWishlistDisplay,
  commerceApi as defaultCommerceApi,
} from '../services/commerce/commerceApi.js';
import {
  applyWishlistAcknowledgements,
  describeMerge,
  wishlistMergePayload,
} from '../services/commerce/guestMerge.js';

import { AUTH_STATUS, useOptionalAuth } from './authStore.js';
import { readWithMigration, writeStored } from './storage.js';
import { useAccountMerge } from './useAccountMerge.js';
import {
  isValidWishlistId,
  LEGACY_WISHLIST_STORAGE_KEY,
  MAX_WISHLIST_ITEMS,
  parseStoredWishlist,
  serializeWishlist,
  WISHLIST_STORAGE_KEY,
  WishlistContext,
} from './wishlistStore.js';

function readInitialIds() {
  const { raw } = readWithMigration(WISHLIST_STORAGE_KEY, {
    key: LEGACY_WISHLIST_STORAGE_KEY,
    kind: 'sessionStorage',
  });
  return new Set(parseStoredWishlist(raw));
}

/**
 * Storefront-wide wishlist (product-level), shared by cards, Quick View, the PDP, the bag
 * ("move to wishlist") and the wishlist page. Two sources, never mixed:
 * - **Guest**: device ids in localStorage, followed across tabs (unchanged).
 * - **Account**: the Phase 17 server wishlist (`/me/wishlist`) for the signed-in customer only,
 *   in memory, dropped on sign-out or account switch. Saves are idempotent set operations, so a
 *   heart changes at once and is rolled back if the server refuses; the server's answer is then
 *   authoritative. Guest saves are merged once after a sign-in in this tab.
 */
export function WishlistProvider({ children, commerceApi = defaultCommerceApi }) {
  const [wishlistedIds, setWishlistedIds] = useState(readInitialIds);
  const idsRef = useRef(wishlistedIds);
  const lastWrittenRef = useRef(null);

  useEffect(() => {
    const serialized = serializeWishlist(wishlistedIds);
    if (serialized === lastWrittenRef.current) return;
    lastWrittenRef.current = serialized;
    writeStored(WISHLIST_STORAGE_KEY, serialized);
  }, [wishlistedIds]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== WISHLIST_STORAGE_KEY && event.key !== null) return;
      const raw = event.key === null ? null : event.newValue;
      const next = new Set(parseStoredWishlist(raw));
      lastWrittenRef.current = raw;
      idsRef.current = next;
      setWishlistedIds(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /**
   * Adds or removes a product synchronously against the latest ids. Returns true when the
   * wishlist now matches `next` (already saved counts as success), false for an invalid id or a
   * full wishlist — so "move to wishlist" can remove the bag line only after a real save.
   */
  const setWishlisted = useCallback((id, next) => {
    if (!isValidWishlistId(id)) return false;
    const prev = idsRef.current;
    const has = prev.has(id);
    if (Boolean(next) === has) return true;
    if (next && prev.size >= MAX_WISHLIST_ITEMS) return false;
    const updated = new Set(prev);
    if (next) updated.add(id);
    else updated.delete(id);
    idsRef.current = updated;
    setWishlistedIds(updated);
    return true;
  }, []);

  const saveToWishlist = useCallback((id) => setWishlisted(id, true), [setWishlisted]);
  const isWishlisted = useCallback((id) => wishlistedIds.has(id), [wishlistedIds]);

  const clearWishlist = useCallback(() => {
    idsRef.current = new Set();
    setWishlistedIds(idsRef.current);
  }, []);

  /* ----------------------------------------------------------------- account source */

  const auth = useOptionalAuth();
  const customerId =
    auth?.status === AUTH_STATUS.SIGNED_IN && typeof auth.customer?.id === 'string'
      ? auth.customer.id
      : null;
  // Session still being restored: whose wishlist to show is not known yet (no guest flash).
  const restoring = auth?.status === AUTH_STATUS.UNKNOWN;
  const withSession = auth?.withSession;
  const call = useCallback(
    (request) => (withSession ? withSession(request) : request()),
    [withSession],
  );
  const loadWishlist = useCallback(
    async (options) => {
      const data = await call(() => commerceApi.getWishlist(options));
      // Saved products carry their public slug: remember it so details can be resolved.
      rememberProductRefs(data.items.map((item) => item.product).filter(Boolean));
      return data;
    },
    [call, commerceApi],
  );
  const account = useAccountResource(customerId, loadWishlist, carryWishlistDisplay);
  const accountRef = useRef(account);
  useEffect(() => {
    accountRef.current = account;
  });
  // Optimistic hearts: productId -> desired state while the server confirms.
  const [overrides, setOverrides] = useState(() => new Map());
  const [notice, setNotice] = useState({ text: '', id: 0 });

  const setAccountSaved = useCallback(
    async (id, next) => {
      if (!isValidWishlistId(id)) return false;
      const desired = Boolean(next);
      const items = accountRef.current.data?.items ?? [];
      if (desired && !items.some((item) => item.productId === id)) {
        if (items.length >= (accountRef.current.data?.limit ?? MAX_WISHLIST_ITEMS)) return false;
      }
      setOverrides((previous) => new Map(previous).set(id, desired));
      const outcome = await accountRef.current.mutate(() =>
        call(() => (desired ? commerceApi.saveProduct(id) : commerceApi.unsaveProduct(id))),
      );
      setOverrides((previous) => {
        const updated = new Map(previous);
        updated.delete(id);
        return updated;
      });
      if (outcome.ok) {
        rememberProductRefs(outcome.data.items.map((item) => item.product).filter(Boolean));
        return true;
      }
      setNotice((current) => ({
        text: 'Your wishlist could not be updated just now. Please try again.',
        id: current.id + 1,
      }));
      return false;
    },
    [call, commerceApi],
  );

  const merge = useAccountMerge({
    kind: 'wishlist',
    customerId,
    signInSerial: auth?.signInSerial ?? 0,
    snapshot: () => wishlistMergePayload(idsRef.current),
    send: (payload, key) => call(() => commerceApi.mergeWishlist(payload, key)),
    acknowledge: (result, record) => {
      const { remaining, rejected } = applyWishlistAcknowledgements(
        idsRef.current,
        record.payload,
        result.acknowledgements,
      );
      idsRef.current = new Set(remaining);
      setWishlistedIds(idsRef.current);
      accountRef.current.retry();
      return describeMerge({ wishlistRejected: rejected });
    },
  });

  const accountIds = useMemo(() => {
    const ids = new Set((account.data?.items ?? []).map((item) => item.productId));
    for (const [id, desired] of overrides) {
      if (desired) ids.add(id);
      else ids.delete(id);
    }
    return ids;
  }, [account.data, overrides]);
  const isAccountSaved = useCallback((id) => accountIds.has(id), [accountIds]);
  const saveAccount = useCallback((id) => setAccountSaved(id, true), [setAccountSaved]);

  const value = useMemo(
    () =>
      customerId
        ? {
            mode: 'account',
            status: account.status,
            error: account.error,
            retry: account.retry,
            items: account.data?.items ?? [],
            wishlistedIds: accountIds,
            count: accountIds.size,
            isWishlisted: isAccountSaved,
            setWishlisted: setAccountSaved,
            saveToWishlist: saveAccount,
            clearWishlist: () => false,
            notice,
            merge,
          }
        : {
            mode: 'guest',
            status: restoring ? 'loading' : 'ready',
            wishlistedIds,
            count: wishlistedIds.size,
            isWishlisted,
            setWishlisted,
            saveToWishlist,
            clearWishlist,
          },
    [
      customerId,
      restoring,
      account,
      accountIds,
      isAccountSaved,
      setAccountSaved,
      saveAccount,
      notice,
      merge,
      wishlistedIds,
      isWishlisted,
      setWishlisted,
      saveToWishlist,
      clearWishlist,
    ],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
