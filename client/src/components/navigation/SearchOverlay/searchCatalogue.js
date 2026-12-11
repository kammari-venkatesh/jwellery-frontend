/**
 * Header SearchOverlay helper powered by the centralized Phase 09 catalogue search utilities.
 * Keeps illustrative catalogue search deterministic across both overlay preview and `/search`.
 */
import { listDestinations, primaryNavigation } from '../../../config/navigation.js';
import { mockProducts } from '../../../data/mock/catalogue.js';
import {
  normalizeSearchText,
  searchProducts,
  tokenizeSearchQuery,
} from '../../../services/catalogue/catalogueSearch.js';

export const MAX_RESULTS = 6;

export const tokenize = tokenizeSearchQuery;

function matchesAllLabel(text, tokens) {
  const haystack = normalizeSearchText(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));
  return tokens.every((token) => haystack.some((word) => word.startsWith(token)));
}

const utilityPaths = new Set(['/account', '/wishlist', '/bag']);
const destinations = listDestinations().filter((d) => !utilityPaths.has(d.to));

export const popularCategories = primaryNavigation
  .filter((item) => item.menu && item.to.startsWith('/shop/'))
  .map(({ id, label, to }) => ({ id, label, to }));

/** Overlay row for a storefront product view model (illustrative or live). */
export function toSearchRow(product) {
  return {
    id: product.id,
    name: product.name,
    material: product.material ?? null,
    category: product.category ?? null,
    price: product.price,
    from: Number.isInteger(product.priceTo) && product.priceTo > product.price,
    image: product.images[0]?.src ?? null,
    available: product.available,
    to: product.href ?? `/products/${product.slug ?? product.id}`,
  };
}

/** Category and collection pages whose names match every query token (navigation config). */
export function searchLinks(query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  return destinations.filter((d) => matchesAllLabel(d.label, tokens));
}

/** Illustrative catalogue only (development and tests). */
export function getSuggestedProducts() {
  return mockProducts.slice(0, 4).map(toSearchRow);
}

/** Illustrative catalogue only (development and tests): local search over the 24 pieces. */
export function searchCatalogue(query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { products: [], links: [], total: 0 };

  const matchedProducts = searchProducts(mockProducts, query).map(toSearchRow);

  const linkHits = searchLinks(query);
  return {
    products: matchedProducts.slice(0, MAX_RESULTS),
    links: linkHits.slice(0, MAX_RESULTS),
    total: matchedProducts.length + linkHits.length,
    totalProducts: matchedProducts.length,
  };
}

/** Splits `text` into segments, marking words that start with a query token. */
export function highlight(text, query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [{ text, match: false }];
  return text
    .split(/(\s+)/)
    .filter((part) => part !== '')
    .map((part) => {
      const word = tokenizeSearchQuery(part)[0];
      const match = Boolean(word) && tokens.some((token) => word.startsWith(token));
      return { text: part, match };
    });
}
