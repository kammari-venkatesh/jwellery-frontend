/**
 * Product detail lookup (Phase 10, local fixtures). The replaceable boundary for Phase 16/19:
 * swap these functions for `/api/v1/products/:slug` without changing the page components.
 */
import { mockProducts } from '../../data/mock/catalogue.js';
import {
  buildVariants,
  materialSpecFor,
  METAL_LABELS,
  getProductDetailDefinitions,
  SIZE_SYSTEMS,
} from '../../data/mock/productDetails.js';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 120;

// Built on first use, so production builds (live catalogue) never evaluate the fixtures.
let indexes = null;
function fixtureIndexes() {
  indexes ??= {
    byId: new Map(mockProducts.map((product) => [product.id, product])),
    bySlug: new Map(mockProducts.map((product) => [product.slug, product])),
  };
  return indexes;
}
const detailCache = new Map();

export function isValidSlug(slug) {
  return typeof slug === 'string' && slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug);
}

export function listProducts() {
  return mockProducts;
}

export function getProductById(id) {
  return typeof id === 'string' ? (fixtureIndexes().byId.get(id) ?? null) : null;
}

/** Canonical product path. Every product link resolves through here. */
export function productPath(product) {
  return `/products/${product.slug}`;
}

function buildGallery(product, definition) {
  const seen = new Set();
  return product.images
    .map((image, index) => ({
      ...image,
      index,
      role: definition?.gallery?.[index]?.role ?? (index === 0 ? 'primary' : 'lifestyle'),
      subject: definition?.gallery?.[index]?.subject ?? 'illustrative',
    }))
    .filter((image) => {
      // Never show the same photograph twice as if it were another view.
      if (seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    });
}

function buildDetail(product) {
  const definition = getProductDetailDefinitions()[product.id] ?? {
    options: [],
    priceAdjustments: {},
    unavailable: [],
    productUnavailable: false,
    gallery: product.images.map((_, index) => ({
      role: index === 0 ? 'primary' : 'lifestyle',
      subject: 'illustrative',
    })),
    photographedMetal: null,
  };
  const variants = buildVariants(product, definition);
  const gallery = buildGallery(product, definition);
  const metalOption = definition.options.find((option) => option.id === 'metal');
  const listedMetal = metalOption?.values.some((entry) => entry.value === product.metal)
    ? product.metal
    : metalOption?.values[0]?.value;
  const photographedMetal = definition.photographedMetal ?? product.metal;

  return Object.freeze({
    product,
    options: definition.options,
    variants,
    gallery,
    /** Clear preselection rule: the metal the catalogue lists the piece in. Sizes never. */
    defaultSelection: Object.freeze(listedMetal ? { metal: listedMetal } : {}),
    photographedMetal,
    photographedMetalLabel: METAL_LABELS[photographedMetal]?.label ?? null,
    productUnavailable:
      product.available === false ||
      definition.productUnavailable ||
      variants.every((variant) => !variant.available),
    /** Structured, owner-confirmed material attributes; `verified: false` until then. */
    materials: materialSpecFor(product),
    sizeSystem: (() => {
      const sizeOption = definition.options.find((option) => option.kind === 'size');
      return sizeOption ? SIZE_SYSTEMS[sizeOption.sizeSystem] : null;
    })(),
  });
}

/** Full detail record for a product, or null for an unknown/invalid slug. Memoised. */
export function getProductDetailBySlug(slug) {
  if (!isValidSlug(slug)) return null;
  const product = fixtureIndexes().bySlug.get(slug);
  if (!product) return null;
  if (!detailCache.has(product.id)) detailCache.set(product.id, buildDetail(product));
  return detailCache.get(product.id);
}

export function getProductDetailById(id) {
  const product = getProductById(id);
  return product ? getProductDetailBySlug(product.slug) : null;
}
