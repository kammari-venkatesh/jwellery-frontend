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

function parseAllowedList(searchParams, key, allowlist) {
  const values = [];
  for (const raw of searchParams.getAll(key)) {
    for (const part of raw.split(',')) {
      const clean = part.trim().toLowerCase();
      if (clean && allowlist.has(clean) && !values.includes(clean)) {
        values.push(clean);
      }
    }
  }
  return values;
}

/** Parses and sanitizes URLSearchParams into validated catalogue query state. */
export function parseCatalogueSearchParams(searchParams, { defaultSort = 'featured' } = {}) {
  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams ?? '');

  const filters = {
    ...EMPTY_FILTERS,
    categories: parseAllowedList(params, 'category', FILTER_ALLOWLISTS.categories),
    subcategories: parseAllowedList(params, 'sub', FILTER_ALLOWLISTS.subcategories),
    metals: parseAllowedList(params, 'metal', FILTER_ALLOWLISTS.metals),
    gemstones: parseAllowedList(params, 'gem', FILTER_ALLOWLISTS.gemstones),
    collections: parseAllowedList(params, 'col', FILTER_ALLOWLISTS.collections),
    occasions: parseAllowedList(params, 'occ', FILTER_ALLOWLISTS.occasions),
    availability: parseAllowedList(params, 'avail', FILTER_ALLOWLISTS.availability),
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
