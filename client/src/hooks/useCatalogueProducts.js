import { useCallback, useEffect, useMemo, useState } from 'react';

import { slugForProduct } from '../services/catalogue/productRefs.js';
import { isLiveCatalogue, liveCatalogue } from '../services/catalogue/source.js';
import { getProductDetailById, getProductDetailBySlug, isValidSlug } from '../services/product';

import { useCatalogueRequest } from './useCatalogueRequest.js';

/**
 * Product lookups for the storefront (Phase 19B).
 *
 * Lookup results, per product id:
 * - `success` (`detail`): the live catalogue returned the product;
 * - `missing`: the catalogue confirmed it no longer exists (HTTP 404);
 * - `loading`: not answered yet;
 * - `error`: the catalogue could not be reached; nothing about the product is concluded;
 * - `unknown`: this browser has no public reference for the saved id (cannot be looked up).
 * Only `missing` may be presented as "no longer available"; the rest keep saved items intact.
 */

const CONCURRENCY = 4;

/* ---------------------------------------------------------------------- one product */

function useMockProductDetail(slug) {
  const detail = useMemo(() => getProductDetailBySlug(slug), [slug]);
  return { status: 'success', data: detail, error: null, retry: () => {} };
}

/** PDP: `data` is the detail, or null when the product does not exist (or the slug is invalid). */
export function useLiveProductDetail(slug) {
  const valid = isValidSlug(slug);
  const response = useCatalogueRequest(valid ? liveCatalogue.product(slug) : null);
  if (!valid) return { status: 'success', data: null, error: null, retry: response.retry };
  return response;
}

export const useProductDetail = isLiveCatalogue ? useLiveProductDetail : useMockProductDetail;

/* ------------------------------------------------------------------ several products */

/** Illustrative catalogue lookup (synchronous). */
export function mockProductLookup(id) {
  const detail = getProductDetailById(id);
  return detail ? { status: 'success', detail } : { status: 'missing' };
}

const noop = () => {};
const MOCK_LOOKUP = isLiveCatalogue
  ? null
  : Object.freeze({ lookup: mockProductLookup, pending: false, failed: false, retry: noop });

function useMockProductLookup() {
  return MOCK_LOOKUP;
}

function resultFor(id, detail) {
  if (detail === null) return { status: 'missing' };
  // The stored slug now names a different product: nothing is confirmed about the saved one.
  if (detail.product.id !== id) return { status: 'unknown' };
  return { status: 'success', detail };
}

/**
 * Resolves saved product ids (bag, wishlist, recently viewed) against the live catalogue:
 * one request per distinct product, de-duplicated through the shared cache, at most four at a
 * time, cancelled when the set of ids changes or the component unmounts.
 */
export function useLiveProductLookup(ids) {
  const unique = useMemo(() => [...new Set(ids)].sort(), [ids]);
  const key = unique.join('|');
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState({ token: null, results: new Map() });
  const token = `${attempt}:${key}`;

  useEffect(() => {
    const queue = unique
      .map((id) => ({ id, slug: slugForProduct(id) }))
      .filter(({ slug }) => slug && liveCatalogue.product(slug).peek() === undefined);
    if (queue.length === 0) return undefined;
    let active = true;
    const handles = new Set();
    const record = (id, result) => {
      if (!active) return;
      setSettled((prev) => {
        const results = prev.token === token ? new Map(prev.results) : new Map();
        results.set(id, result);
        return { token, results };
      });
    };
    const next = () => {
      const job = queue.shift();
      if (!job || !active) return;
      const handle = liveCatalogue.product(job.slug).load();
      handles.add(handle);
      handle.promise
        .then(
          (detail) => record(job.id, resultFor(job.id, detail)),
          (error) => {
            if (error?.name !== 'AbortError') record(job.id, { status: 'error', error });
          },
        )
        .finally(() => {
          handles.delete(handle);
          next();
        });
    };
    for (let i = 0; i < CONCURRENCY; i += 1) next();
    return () => {
      active = false;
      for (const handle of handles) handle.release();
    };
    // `unique` is derived from `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const lookup = useCallback(
    (id) => {
      const slug = slugForProduct(id);
      if (!slug) return { status: 'unknown' };
      const cached = liveCatalogue.product(slug).peek();
      if (cached !== undefined) return resultFor(id, cached);
      if (settled.token === token && settled.results.has(id)) return settled.results.get(id);
      return { status: 'loading' };
    },
    [settled, token],
  );

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const statuses = unique.map((id) => lookup(id).status);
  return {
    lookup,
    pending: statuses.includes('loading'),
    failed: statuses.includes('error'),
    retry,
  };
}

export const useProductLookup = isLiveCatalogue ? useLiveProductLookup : useMockProductLookup;
