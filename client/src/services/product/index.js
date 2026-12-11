export {
  getProductById,
  getProductDetailById,
  getProductDetailBySlug,
  isValidSlug,
  listProducts,
  productPath,
} from './productLookup.js';
export {
  describeSelection,
  findVariant,
  findVariantById,
  getGalleryForSelection,
  getMissingOptions,
  getOptionValueState,
  getPriceDisplay,
  getPurchaseState,
  initialSelection,
  normalizeSelection,
} from './variantResolution.js';
export { scoreRelated, selectRelatedProducts } from './relatedProducts.js';
export {
  pushRecentlyViewed,
  readRecentlyViewed,
  RECENTLY_VIEWED_KEY,
  RECENTLY_VIEWED_LIMIT,
  recordRecentlyViewed,
  resolveRecentlyViewed,
} from './recentlyViewed.js';
