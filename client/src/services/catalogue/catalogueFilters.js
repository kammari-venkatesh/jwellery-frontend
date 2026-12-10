/**
 * Deterministic pure filtering and facet-count utilities for the catalogue service.
 * Rule: OR within the same facet group (e.g. Yellow Gold OR Rose Gold); AND across distinct groups.
 */
import {
  AVAILABILITY_OPTIONS,
  CATEGORY_OPTIONS,
  COLLECTION_OPTIONS,
  GEMSTONE_OPTIONS,
  METAL_OPTIONS,
  OCCASION_OPTIONS,
  SUBCATEGORY_OPTIONS,
} from './filterMeta.js';

export const EMPTY_FILTERS = Object.freeze({
  categories: [],
  subcategories: [],
  metals: [],
  gemstones: [],
  collections: [],
  occasions: [],
  availability: [],
  minPrice: null, // integer INR
  maxPrice: null, // integer INR
});

/** Filters product list strictly by the fixed route/context predicates (`newArrival`, `category`, etc.). */
export function applyBaseContext(products, baseFilter = {}) {
  return products.filter((product) => {
    if (baseFilter.newArrivalOnly && !product.newArrival) return false;
    if (baseFilter.bestsellerOnly && !product.bestseller) return false;
    if (baseFilter.category && product.categorySlug !== baseFilter.category) return false;
    if (baseFilter.subcategory && product.subcategorySlug !== baseFilter.subcategory) return false;
    if (baseFilter.collection && !product.collections?.includes(baseFilter.collection))
      return false;
    if (baseFilter.occasion && !product.occasions?.includes(baseFilter.occasion)) return false;
    if (baseFilter.gifting && !product.gifting?.includes(baseFilter.gifting)) return false;
    return true;
  });
}

function matchesSingleGroup(product, groupKey, selected) {
  if (!selected || selected.length === 0) return true;
  switch (groupKey) {
    case 'categories':
      return selected.includes(product.categorySlug);
    case 'subcategories':
      return selected.includes(product.subcategorySlug);
    case 'metals':
      return selected.includes(product.metal);
    case 'gemstones':
      return selected.includes(product.gemstone);
    case 'collections':
      return Boolean(product.collections?.some((c) => selected.includes(c)));
    case 'occasions':
      return Boolean(product.occasions?.some((o) => selected.includes(o)));
    case 'availability': {
      const wantAvail = selected.includes('available');
      const wantUnavail = selected.includes('unavailable');
      if (wantAvail && wantUnavail) return true;
      if (wantAvail) return Boolean(product.available);
      if (wantUnavail) return !product.available;
      return true;
    }
    default:
      return true;
  }
}

function matchesPriceRange(product, minPriceInr, maxPriceInr) {
  const priceInr = product.price / 100;
  if (Number.isFinite(minPriceInr) && priceInr < minPriceInr) return false;
  if (Number.isFinite(maxPriceInr) && priceInr > maxPriceInr) return false;
  return true;
}

/** Applies user filter selections, optionally skipping one facet group (for OR facet counts). */
export function applyUserFilters(products, filters = EMPTY_FILTERS, excludeGroup = null) {
  const groups = [
    'categories',
    'subcategories',
    'metals',
    'gemstones',
    'collections',
    'occasions',
    'availability',
  ];

  return products.filter((product) => {
    for (const groupKey of groups) {
      if (groupKey === excludeGroup) continue;
      if (!matchesSingleGroup(product, groupKey, filters[groupKey])) return false;
    }
    if (
      excludeGroup !== 'price' &&
      !matchesPriceRange(product, filters.minPrice, filters.maxPrice)
    ) {
      return false;
    }
    return true;
  });
}

function buildOptionsForGroup(contextProducts, filters, groupKey, catalogOptions) {
  // Options come from the scoped context list so empty groups never clutter narrower routes.
  const baseEligible = catalogOptions.filter((opt) =>
    contextProducts.some((p) => matchesSingleGroup(p, groupKey, [opt.value])),
  );
  if (baseEligible.length <= 1) return [];

  const pool = applyUserFilters(contextProducts, filters, groupKey);
  return baseEligible.map((opt) => ({
    ...opt,
    count: pool.filter((p) => matchesSingleGroup(p, groupKey, [opt.value])).length,
    selected: filters[groupKey]?.includes(opt.value) ?? false,
  }));
}

/** Computes visible non-empty filter groups and live option counts for the current context. */
export function buildFacetGroups(contextProducts, filters, locked = {}) {
  const groups = [];

  if (!locked.category) {
    const options = buildOptionsForGroup(contextProducts, filters, 'categories', CATEGORY_OPTIONS);
    if (options.length > 1) groups.push({ id: 'categories', label: 'Category', options });
  }

  if (!locked.subcategory) {
    const options = buildOptionsForGroup(
      contextProducts,
      filters,
      'subcategories',
      SUBCATEGORY_OPTIONS,
    );
    if (options.length > 1) groups.push({ id: 'subcategories', label: 'Style', options });
  }

  const metals = buildOptionsForGroup(contextProducts, filters, 'metals', METAL_OPTIONS);
  if (metals.length > 1) groups.push({ id: 'metals', label: 'Metal', options: metals });

  const gemstones = buildOptionsForGroup(contextProducts, filters, 'gemstones', GEMSTONE_OPTIONS);
  if (gemstones.length > 1) groups.push({ id: 'gemstones', label: 'Gemstone', options: gemstones });

  const collections = buildOptionsForGroup(
    contextProducts,
    filters,
    'collections',
    COLLECTION_OPTIONS,
  );
  if (collections.length > 1) {
    groups.push({ id: 'collections', label: 'Collection', options: collections });
  }

  const occasions = buildOptionsForGroup(contextProducts, filters, 'occasions', OCCASION_OPTIONS);
  if (occasions.length > 1) groups.push({ id: 'occasions', label: 'Occasion', options: occasions });

  const availability = buildOptionsForGroup(
    contextProducts,
    filters,
    'availability',
    AVAILABILITY_OPTIONS,
  );
  if (availability.length > 1) {
    groups.push({ id: 'availability', label: 'Availability', options: availability });
  }

  return groups;
}

/** Converts active filters into removable token descriptors for ActiveFilters bar. */
export function listActiveFilterTokens(filters) {
  const tokens = [];
  const labelMaps = {
    categories: new Map(CATEGORY_OPTIONS.map((o) => [o.value, o.label])),
    subcategories: new Map(SUBCATEGORY_OPTIONS.map((o) => [o.value, o.label])),
    metals: new Map(METAL_OPTIONS.map((o) => [o.value, o.label])),
    gemstones: new Map(GEMSTONE_OPTIONS.map((o) => [o.value, o.label])),
    collections: new Map(COLLECTION_OPTIONS.map((o) => [o.value, o.label])),
    occasions: new Map(OCCASION_OPTIONS.map((o) => [o.value, o.label])),
    availability: new Map(AVAILABILITY_OPTIONS.map((o) => [o.value, o.label])),
  };

  for (const [groupKey, map] of Object.entries(labelMaps)) {
    for (const val of filters[groupKey] ?? []) {
      tokens.push({
        id: `${groupKey}:${val}`,
        groupKey,
        value: val,
        label: map.get(val) ?? val,
      });
    }
  }

  if (Number.isFinite(filters.minPrice) || Number.isFinite(filters.maxPrice)) {
    const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    let priceLabel;
    if (Number.isFinite(filters.minPrice) && Number.isFinite(filters.maxPrice)) {
      priceLabel = `${fmt(filters.minPrice)} – ${fmt(filters.maxPrice)}`;
    } else if (Number.isFinite(filters.minPrice)) {
      priceLabel = `From ${fmt(filters.minPrice)}`;
    } else {
      priceLabel = `Under ${fmt(filters.maxPrice)}`;
    }
    tokens.push({
      id: 'price',
      groupKey: 'price',
      value: 'price',
      label: priceLabel,
    });
  }

  return tokens;
}
