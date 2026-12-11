/**
 * Canonical filter groups, option definitions, and sort modes for the Phase 09 catalogue service.
 */
export const CATEGORY_OPTIONS = Object.freeze([
  { value: 'rings', label: 'Rings' },
  { value: 'earrings', label: 'Earrings' },
  { value: 'necklaces', label: 'Necklaces' },
  { value: 'bracelets', label: 'Bracelets' },
]);

export const SUBCATEGORY_OPTIONS = Object.freeze([
  { value: 'solitaire', label: 'Solitaire' },
  { value: 'bands', label: 'Bands' },
  { value: 'stackable', label: 'Stackable' },
  { value: 'statement', label: 'Statement' },
  { value: 'stud', label: 'Studs' },
  { value: 'hoop', label: 'Hoops' },
  { value: 'drop', label: 'Drops' },
  { value: 'pendant', label: 'Pendants' },
  { value: 'chain', label: 'Chains' },
  { value: 'layering', label: 'Layering' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'bangle', label: 'Bangles' },
  { value: 'everyday', label: 'Everyday' },
]);

export const METAL_OPTIONS = Object.freeze([
  { value: 'yellow-gold', label: 'Yellow Gold' },
  { value: 'rose-gold', label: 'Rose Gold' },
  { value: 'white-gold', label: 'White Gold' },
  { value: 'gold-plated', label: 'Gold Plated' },
]);

export const GEMSTONE_OPTIONS = Object.freeze([
  { value: 'diamond', label: 'Diamond' },
  { value: 'pearl', label: 'Pearl' },
  { value: 'none', label: 'Polished Metal' },
]);

export const COLLECTION_OPTIONS = Object.freeze([
  { value: 'signature', label: 'Signature Collection' },
  { value: 'everyday-gold', label: 'Everyday Gold' },
  { value: 'modern-heirlooms', label: 'Modern Heirlooms' },
  { value: 'bridal', label: 'Bridal Jewellery' },
]);

export const OCCASION_OPTIONS = Object.freeze([
  { value: 'wedding', label: 'Wedding' },
  { value: 'everyday', label: 'Everyday' },
  { value: 'celebrations', label: 'Celebrations' },
]);

export const AVAILABILITY_OPTIONS = Object.freeze([
  { value: 'available', label: 'Ready to Order' },
  { value: 'unavailable', label: 'Currently Unavailable' },
]);

export const PRICE_PRESETS = Object.freeze([
  { id: 'under-50k', label: 'Under ₹50,000', minInr: null, maxInr: 50000 },
  { id: '50k-150k', label: '₹50,000 – ₹1,50,000', minInr: 50000, maxInr: 150000 },
  { id: 'above-150k', label: 'Above ₹1,50,000', minInr: 150000, maxInr: null },
]);

export const SORT_OPTIONS = Object.freeze([
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'bestselling', label: 'Bestselling' },
]);

export const ALLOWED_SORTS = new Set(SORT_OPTIONS.map((o) => o.value));

export const FILTER_ALLOWLISTS = Object.freeze({
  categories: new Set(CATEGORY_OPTIONS.map((o) => o.value)),
  subcategories: new Set(SUBCATEGORY_OPTIONS.map((o) => o.value)),
  metals: new Set(METAL_OPTIONS.map((o) => o.value)),
  gemstones: new Set(GEMSTONE_OPTIONS.map((o) => o.value)),
  collections: new Set(COLLECTION_OPTIONS.map((o) => o.value)),
  occasions: new Set(OCCASION_OPTIONS.map((o) => o.value)),
  availability: new Set(AVAILABILITY_OPTIONS.map((o) => o.value)),
});

export const PAGE_SIZE = 12;

/**
 * Live catalogue sort labels. The API's `bestselling` order is an editorial ranking
 * (`meta.rankingSource: 'editorial'`), not sales data, so it is not called "Bestselling".
 */
export const LIVE_SORT_OPTIONS = Object.freeze(
  SORT_OPTIONS.map((option) =>
    option.value === 'bestselling' ? { ...option, label: 'Editor’s Selection' } : option,
  ),
);
