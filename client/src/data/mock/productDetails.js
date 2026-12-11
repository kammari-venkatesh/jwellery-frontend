/**
 * PHASE 10 PRODUCT DETAIL FIXTURES — demonstration data only.
 *
 * Extends `catalogue.js` without changing it: product IDs, slugs, prices, homepage flags and
 * filter fields stay exactly where Phase 09 put them. This module adds what a product detail page
 * needs and the listing does not:
 *
 * - `options`: the purchasable option axes (metal, finish, ring size, length, …), data-driven.
 * - `variants`: every real purchasable combination, each with a stable ID, a demonstration SKU,
 *   its option values, an integer-paise price, availability and the gallery images that show it.
 * - `gallery`: what each catalogue photograph is (role) and whether it shows THIS piece or is an
 *   illustrative stand-in borrowed from another piece (see PHOTOGRAPHY_BACKLOG.md §5).
 *
 * Nothing here is verified inventory, stock, certification, purity, sizing or pricing. Option
 * counts follow each card's existing `variantNote` ("3 finishes", "2 lengths", …) so the listing
 * and the detail page agree. Card prices stay the lowest variant price.
 */

import { SIZE_SYSTEMS } from '../sizeSystems.js';

/** Swatch tones are presentation only; selection is never conveyed by colour alone. */
export const METAL_LABELS = Object.freeze({
  'yellow-gold': { label: 'Yellow Gold', swatch: '#d8c08a', code: 'YG' },
  'rose-gold': { label: 'Rose Gold', swatch: '#d9a79a', code: 'RG' },
  'white-gold': { label: 'White Gold', swatch: '#e4e2dc', code: 'WG' },
  'gold-plated': { label: 'Gold Plated', swatch: '#cfb57a', code: 'GP' },
});

export { SIZE_SYSTEMS };

const RING_SIZES = ['10', '11', '12', '13', '14', '15', '16', '17', '18'];

/** Category letter + product number for demonstration SKUs: demo-ring-01 → R01. */
function skuStem(productId) {
  const match = /^demo-(ring|earrings|necklace|bracelet)-(\d+)$/.exec(productId);
  if (!match) return productId.toUpperCase();
  const letter = { ring: 'R', earrings: 'E', necklace: 'N', bracelet: 'B' }[match[1]];
  return `${letter}${match[2]}`;
}

function valueSlug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function valueCode(optionId, value) {
  if (optionId === 'metal') return METAL_LABELS[value]?.code ?? valueSlug(value).toUpperCase();
  return valueSlug(value).replace(/-/g, '').toUpperCase();
}

function metalOption(values) {
  return {
    id: 'metal',
    kind: 'metal',
    label: 'Metal',
    required: true,
    values: values.map((value) => ({
      value,
      label: METAL_LABELS[value].label,
      swatch: METAL_LABELS[value].swatch,
    })),
  };
}

function finishOption(values) {
  return {
    id: 'finish',
    kind: 'finish',
    label: 'Finish',
    required: true,
    values: values.map((value) => ({ value: valueSlug(value), label: value })),
  };
}

function sizeOption(systemId, values) {
  const system = SIZE_SYSTEMS[systemId];
  return {
    id: 'size',
    kind: 'size',
    label: system.label,
    sizeSystem: systemId,
    required: true,
    values: values.map((value) => ({ value: valueSlug(value), label: value })),
  };
}

/**
 * Builds every combination of the option axes as a variant.
 * - `defaults`: option values preselected on load by a clear rule (the catalogue's listed metal).
 *   Sizes are never preselected.
 * - `priceAdjustments`: { optionId: { value: paise } } added to the catalogue (lowest) price.
 * - `unavailable`: partial option matches that are not purchasable.
 * - `photographedMetal`: variants in this metal (or with no metal axis) show the product gallery;
 *   other metals have no photography of their own and reference no images.
 */
function defineProduct(
  productId,
  {
    options = [],
    priceAdjustments = {},
    unavailable = [],
    productUnavailable = false,
    gallery,
    photographedMetal = null,
  },
) {
  return {
    productId,
    options,
    priceAdjustments,
    unavailable,
    productUnavailable,
    gallery,
    photographedMetal,
  };
}

function combinations(options) {
  return options.reduce(
    (acc, option) =>
      acc.flatMap((partial) =>
        option.values.map((entry) => ({ ...partial, [option.id]: entry.value })),
      ),
    [{}],
  );
}

function matchesPartial(selection, partial) {
  return Object.entries(partial).every(([key, value]) => selection[key] === value);
}

/** Expands a definition into variants for a catalogue product. Pure and deterministic. */
export function buildVariants(product, definition) {
  const stem = skuStem(product.id);
  const galleryRefs = definition.gallery.map((_, index) => index);
  return combinations(definition.options).map((values) => {
    const keys = definition.options.map((option) => option.id);
    const suffix = keys.map((key) => valueSlug(values[key])).join('--');
    const id = suffix ? `${product.id}--${suffix}` : `${product.id}--standard`;
    const sku = ['AYR', stem, ...keys.map((key) => valueCode(key, values[key]))].join('-');
    const adjustment = keys.reduce(
      (sum, key) => sum + (definition.priceAdjustments[key]?.[values[key]] ?? 0),
      0,
    );
    const blocked = definition.unavailable.some((partial) => matchesPartial(values, partial));
    const photographed =
      !('metal' in values) || values.metal === (definition.photographedMetal ?? product.metal);
    return Object.freeze({
      id,
      sku,
      productId: product.id,
      options: Object.freeze(values),
      price: product.price + adjustment,
      available: !definition.productUnavailable && product.available !== false && !blocked,
      imageRefs: photographed ? galleryRefs : [],
    });
  });
}

const THIS_PIECE = 'this-piece';
const ILLUSTRATIVE = 'illustrative';

/**
 * Gallery entries map 1:1 onto the catalogue's `images` array (same order).
 * role: primary (studio) · worn · lifestyle · detail.
 * subject: `this-piece` when the photograph is of this design; `illustrative` when it was borrowed
 * from another piece or campaign and must not be presented as this exact product.
 */
const g = (role, subject) => ({ role, subject });

// Built on first use, so builds that never read the fixtures (production) drop them entirely.
const buildDefinitions = () => [
  defineProduct('demo-ring-01', {
    options: [
      metalOption(['yellow-gold', 'rose-gold', 'white-gold']),
      sizeOption('ring-in', RING_SIZES),
    ],
    priceAdjustments: { metal: { 'white-gold': 400000 } },
    unavailable: [
      { metal: 'rose-gold', size: '17' },
      { metal: 'rose-gold', size: '18' },
      { metal: 'white-gold', size: '10' },
    ],
    gallery: [g('primary', THIS_PIECE), g('worn', THIS_PIECE)],
  }),
  defineProduct('demo-necklace-01', {
    options: [metalOption(['rose-gold', 'yellow-gold'])],
    gallery: [g('primary', THIS_PIECE), g('worn', THIS_PIECE)],
  }),
  defineProduct('demo-earrings-01', {
    options: [metalOption(['white-gold', 'yellow-gold'])],
    gallery: [g('primary', THIS_PIECE), g('worn', THIS_PIECE)],
  }),
  defineProduct('demo-bracelet-01', {
    productUnavailable: true,
    gallery: [g('primary', THIS_PIECE)],
  }),
  defineProduct('demo-ring-02', {
    options: [metalOption(['yellow-gold', 'rose-gold']), sizeOption('ring-in', RING_SIZES)],
    gallery: [g('primary', THIS_PIECE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-earrings-02', {
    options: [sizeOption('hoop', ['Small', 'Medium'])],
    priceAdjustments: { size: { medium: 300000 } },
    gallery: [g('primary', THIS_PIECE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-ring-03', {
    options: [
      metalOption(['yellow-gold', 'rose-gold', 'white-gold']),
      sizeOption('ring-in', RING_SIZES),
    ],
    priceAdjustments: { metal: { 'white-gold': 300000 } },
    gallery: [g('primary', THIS_PIECE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-ring-04', {
    options: [
      metalOption(['yellow-gold', 'rose-gold', 'white-gold']),
      sizeOption('ring-in', RING_SIZES),
    ],
    priceAdjustments: { metal: { 'white-gold': 300000 } },
    gallery: [g('primary', ILLUSTRATIVE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-ring-05', {
    options: [metalOption(['rose-gold', 'yellow-gold']), sizeOption('ring-in', RING_SIZES)],
    unavailable: [{ metal: 'yellow-gold', size: '18' }],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-ring-06', {
    options: [sizeOption('ring-in', ['12', '14'])],
    gallery: [g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-earrings-03', {
    options: [metalOption(['yellow-gold', 'rose-gold', 'white-gold'])],
    priceAdjustments: { metal: { 'white-gold': 300000 } },
    unavailable: [{ metal: 'white-gold' }],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('worn', ILLUSTRATIVE)],
  }),
  defineProduct('demo-earrings-04', {
    options: [metalOption(['rose-gold', 'yellow-gold'])],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-earrings-05', {
    gallery: [g('primary', ILLUSTRATIVE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-earrings-06', {
    options: [finishOption(['Polished', 'Satin'])],
    gallery: [g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-necklace-02', {
    options: [sizeOption('necklace-cm', ['40 cm', '45 cm'])],
    priceAdjustments: { size: { '45-cm': 200000 } },
    gallery: [g('lifestyle', ILLUSTRATIVE), g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-necklace-03', {
    options: [sizeOption('necklace-cm', ['40 cm', '45 cm'])],
    priceAdjustments: { size: { '45-cm': 250000 } },
    unavailable: [{ size: '45-cm' }],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-necklace-04', {
    gallery: [g('lifestyle', ILLUSTRATIVE), g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-necklace-05', {
    options: [metalOption(['yellow-gold', 'rose-gold'])],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('lifestyle', ILLUSTRATIVE)],
  }),
  defineProduct('demo-necklace-06', {
    options: [sizeOption('necklace-cm', ['40 cm', '45 cm'])],
    priceAdjustments: { size: { '45-cm': 150000 } },
    productUnavailable: true,
    gallery: [g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-bracelet-02', {
    options: [sizeOption('bangle-letter', ['S', 'M', 'L'])],
    unavailable: [{ size: 'l' }],
    gallery: [g('primary', ILLUSTRATIVE), g('worn', ILLUSTRATIVE)],
  }),
  defineProduct('demo-bracelet-03', {
    options: [metalOption(['rose-gold', 'yellow-gold'])],
    gallery: [g('lifestyle', ILLUSTRATIVE), g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-bracelet-04', {
    options: [sizeOption('bracelet-cm', ['16.5 cm', '17.5 cm'])],
    priceAdjustments: { size: { '17-5-cm': 100000 } },
    gallery: [g('worn', ILLUSTRATIVE)],
  }),
  defineProduct('demo-bracelet-05', {
    options: [sizeOption('bracelet-cm', ['16.5 cm', '17.5 cm'])],
    priceAdjustments: { size: { '17-5-cm': 600000 } },
    gallery: [g('primary', ILLUSTRATIVE)],
  }),
  defineProduct('demo-bracelet-06', {
    options: [sizeOption('bangle-letter', ['S', 'M'])],
    gallery: [g('primary', ILLUSTRATIVE)],
  }),
];

let definitionsById = null;

/** Product id → detail definition (illustrative fixtures). */
export function getProductDetailDefinitions() {
  definitionsById ??= Object.freeze(
    Object.fromEntries(buildDefinitions().map((definition) => [definition.productId, definition])),
  );
  return definitionsById;
}

/**
 * Material attributes, kept apart from the catalogue's free-text `material` line so verified
 * data can replace it field by field without a catalogue migration (IDs, slugs, variant IDs and
 * Phase 09 filter fields are untouched).
 *
 * - `baseMaterial`: the metal or alloy the piece is made of (owner to confirm).
 * - `finish`: surface finish (polished, satin, textured…).
 * - `plating`: plating type and, where known, thickness.
 * - `decorativeStones`: stone type(s) as sold (simulants named as such).
 *
 * Every field stays `null` until the owner confirms it. NOTHING may be inferred from the listed
 * demonstration text (e.g. "18k yellow gold · 0.50 ct") — see PRODUCT_DETAIL_ARCHITECTURE.md
 * §15 for the terminology inventory. Add confirmed entries here keyed by product id, with
 * `verified: true`.
 */
export const MATERIAL_FIELDS = Object.freeze([
  'baseMaterial',
  'finish',
  'plating',
  'decorativeStones',
]);

export const productMaterialSpecs = Object.freeze({});

/** Structured material record for a product; unverified (all null) unless confirmed above. */
export function materialSpecFor(product, specs = productMaterialSpecs) {
  const confirmed = specs[product.id];
  const fields = Object.fromEntries(
    MATERIAL_FIELDS.map((field) => [field, confirmed?.[field] ?? null]),
  );
  return Object.freeze({
    ...fields,
    verified: confirmed?.verified === true,
    /** The catalogue's demonstration text, shown only with an "Illustrative" label. */
    listedAs: product.material ?? null,
  });
}
