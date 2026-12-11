/**
 * Safe validation, parsing, and serialization between URLSearchParams and structured
 * catalogue discovery state (query, filters, sort, page).
 */
import { EMPTY_FILTERS } from './catalogueFilters.js';
import { normalizeSort } from './catalogueSort.js';
import { FILTER_ALLOWLISTS } from './filterMeta.js';

const PARAM_KEY_TO_GROUP = {
  category: 'categories',
  sub: 'subcategories',
  metal: 'metals',
  gem: 'gemstones',
  col: 'collections',
  occ: 'occasions',
  avail: 'availability',
};

function parsePositiveInt(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (!/^\d+$/.test(String(raw).trim())) return null;
  const parsed = Number.parseInt(String(raw).trim(), 10);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

const MAX_VALUES_PER_GROUP = 8;

/** Default (illustrative catalogue) validation: the fixed allowlists of `filterMeta`. */
export function isAllowlistedFilterValue(groupKey, value) {
  return FILTER_ALLOWLISTS[groupKey]?.has(value) ?? false;
}

function parseAllowedList(searchParams, key, groupKey, isAllowed) {
  const values = [];
  for (const raw of searchParams.getAll(key)) {
    for (const part of raw.split(',')) {
      const clean = part.trim().toLowerCase();
      if (
        clean &&
        values.length < MAX_VALUES_PER_GROUP &&
        isAllowed(groupKey, clean) &&
        !values.includes(clean)
      ) {
        values.push(clean);
      }
    }
  }
  return values;
}

/**
 * Parses and sanitizes URLSearchParams into validated catalogue query state. `isAllowed`
 * validates filter values: the illustrative allowlists by default, a value pattern for the live
 * catalogue (whose values come from the API's facets).
 */
export function parseCatalogueSearchParams(
  searchParams,
  { defaultSort = 'featured', isAllowed = isAllowlistedFilterValue } = {},
) {
  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams ?? '');

  const filters = {
    ...EMPTY_FILTERS,
    categories: parseAllowedList(params, 'category', 'categories', isAllowed),
    subcategories: parseAllowedList(params, 'sub', 'subcategories', isAllowed),
    metals: parseAllowedList(params, 'metal', 'metals', isAllowed),
    gemstones: parseAllowedList(params, 'gem', 'gemstones', isAllowed),
    collections: parseAllowedList(params, 'col', 'collections', isAllowed),
    occasions: parseAllowedList(params, 'occ', 'occasions', isAllowed),
    availability: parseAllowedList(params, 'avail', 'availability', isAllowed),
    minPrice: parsePositiveInt(params.get('minPrice')),
    maxPrice: parsePositiveInt(params.get('maxPrice')),
  };

  if (
    Number.isFinite(filters.minPrice) &&
    Number.isFinite(filters.maxPrice) &&
    filters.minPrice > filters.maxPrice
  ) {
    [filters.minPrice, filters.maxPrice] = [filters.maxPrice, filters.minPrice];
  }

  const rawPage = parsePositiveInt(params.get('page'));
  const page = rawPage && rawPage >= 1 ? Math.min(rawPage, 50) : 1;
  const sort = normalizeSort(params.get('sort'), defaultSort);
  const query = (params.get('q') ?? '').replace(/\s+/g, ' ').trim();

  return { query, filters, sort, page };
}

/** Serializes state back into clean canonical URLSearchParams (omitting default/empty values). */
export function serializeCatalogueSearchParams({
  query = '',
  filters = EMPTY_FILTERS,
  sort = 'featured',
  defaultSort = 'featured',
  page = 1,
}) {
  const next = new URLSearchParams();
  const cleanQuery = (query ?? '').trim();
  if (cleanQuery) next.set('q', cleanQuery);

  for (const [paramKey, groupKey] of Object.entries(PARAM_KEY_TO_GROUP)) {
    const selected = filters[groupKey];
    if (Array.isArray(selected) && selected.length > 0) {
      next.set(paramKey, selected.join(','));
    }
  }

  if (Number.isFinite(filters.minPrice)) {
    next.set('minPrice', String(Math.round(filters.minPrice)));
  }
  if (Number.isFinite(filters.maxPrice)) {
    next.set('maxPrice', String(Math.round(filters.maxPrice)));
  }
  if (sort && sort !== defaultSort) {
    next.set('sort', sort);
  }
  if (page > 1) {
    next.set('page', String(page));
  }

  return next;
}
