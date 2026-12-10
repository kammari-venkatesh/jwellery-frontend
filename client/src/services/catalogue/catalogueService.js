/**
 * Replaceable Catalogue Discovery Service boundary (Phase 09 local mock catalogue).
 * Separating query/filtering/sorting/pagination from React components ensures Phases 14–19
 * can swap in `/api/v1/products` calls without rewriting the ProductListingPage UI.
 */
import { mockProducts } from '../../data/mock/catalogue.js';

import {
  applyBaseContext,
  applyUserFilters,
  buildFacetGroups,
  EMPTY_FILTERS,
  listActiveFilterTokens,
} from './catalogueFilters.js';
import { searchProducts } from './catalogueSearch.js';
import { sortProducts } from './catalogueSort.js';
import { PAGE_SIZE } from './filterMeta.js';

export function listAllCatalogueProducts() {
  return mockProducts;
}

/**
 * Executes a full synchronous product discovery query for the active route context + filters.
 */
export function queryCatalogue({
  products = mockProducts,
  baseFilter = {},
  locked = {},
  query = '',
  filters = EMPTY_FILTERS,
  sort = 'featured',
  defaultSort = 'featured',
  page = 1,
  pageSize = PAGE_SIZE,
} = {}) {
  const contextProducts = applyBaseContext(products, baseFilter);
  const searchedProducts = query ? searchProducts(contextProducts, query) : contextProducts;

  const facetGroups = buildFacetGroups(searchedProducts, filters, locked);
  const filteredProducts = applyUserFilters(searchedProducts, filters);

  // Preserve deterministic search relevance on /search when using default 'featured' sort.
  const orderedProducts =
    query && sort === defaultSort ? filteredProducts : sortProducts(filteredProducts, sort);

  const totalCount = orderedProducts.length;
  const visibleLimit = Math.max(1, page) * pageSize;
  const visibleProducts = orderedProducts.slice(0, visibleLimit);
  const hasMore = visibleProducts.length < totalCount;
  const activeTokens = listActiveFilterTokens(filters);

  return {
    items: visibleProducts,
    allMatchingItems: orderedProducts,
    totalCount,
    visibleCount: visibleProducts.length,
    contextCount: contextProducts.length,
    hasMore,
    facetGroups,
    activeTokens,
    activeFilterCount: activeTokens.length,
  };
}

/** Computes total matching items for draft filter previews (mobile drawer sticky count). */
export function countMatchingProducts({
  products = mockProducts,
  baseFilter = {},
  query = '',
  filters = EMPTY_FILTERS,
} = {}) {
  const contextProducts = applyBaseContext(products, baseFilter);
  const searchedProducts = query ? searchProducts(contextProducts, query) : contextProducts;
  return applyUserFilters(searchedProducts, filters).length;
}
