/**
 * Deterministic numeric and curated sorting utilities for product discovery listings.
 */
import { ALLOWED_SORTS } from './filterMeta.js';

export function normalizeSort(sortValue, fallback = 'featured') {
  return ALLOWED_SORTS.has(sortValue) ? sortValue : fallback;
}

/** Returns a newly sorted array of products using deterministic numeric & ID tie-breakers. */
export function sortProducts(products, sortKey = 'featured') {
  const normalized = normalizeSort(sortKey);
  const copy = [...products];

  const tieBreak = (a, b) =>
    (a.featuredRank ?? 999) - (b.featuredRank ?? 999) || a.id.localeCompare(b.id);

  switch (normalized) {
    case 'price-asc':
      return copy.sort((a, b) => Number(a.price) - Number(b.price) || tieBreak(a, b));
    case 'price-desc':
      return copy.sort((a, b) => Number(b.price) - Number(a.price) || tieBreak(a, b));
    case 'newest':
      return copy.sort(
        (a, b) =>
          Number(Boolean(b.newArrival)) - Number(Boolean(a.newArrival)) ||
          (a.newestRank ?? 999) - (b.newestRank ?? 999) ||
          tieBreak(a, b),
      );
    case 'bestselling':
      return copy.sort(
        (a, b) =>
          Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
          (a.bestsellerRank ?? 999) - (b.bestsellerRank ?? 999) ||
          tieBreak(a, b),
      );
    case 'featured':
    default:
      return copy.sort(tieBreak);
  }
}
