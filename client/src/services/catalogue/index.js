export { applyBaseContext, EMPTY_FILTERS, listActiveFilterTokens } from './catalogueFilters.js';
export {
  normalizeSearchText,
  scoreSearchMatch,
  searchProducts,
  tokenizeSearchQuery,
} from './catalogueSearch.js';
export {
  countMatchingProducts,
  listAllCatalogueProducts,
  queryCatalogue,
} from './catalogueService.js';
export { normalizeSort, sortProducts } from './catalogueSort.js';
export { ALLOWED_SORTS, PAGE_SIZE, PRICE_PRESETS, SORT_OPTIONS } from './filterMeta.js';
export { parseCatalogueSearchParams, serializeCatalogueSearchParams } from './urlState.js';
