/**
 * Product reference memory (Phase 19B): product id → public slug.
 *
 * The guest bag and wishlist store opaque product ids only, while the Phase 16 public API looks
 * products up by slug (there is no public lookup by id). Every product the storefront shows from
 * the live catalogue records its id → slug pair here, so saved items can be re-resolved later.
 *
 * Stored: ids and slugs only (public catalogue identifiers, no prices, names or personal data),
 * in localStorage `ayra:product-refs:v1`, least recently seen evicted beyond `MAX_REFS`.
 * Phase 19C (server cart and wishlist) makes this unnecessary for signed-in customers.
 */
export const PRODUCT_REFS_KEY = 'ayra:product-refs:v1';
export const MAX_REFS = 400;
const STABLE_ID = /^[a-z0-9]+(?:-+[a-z0-9]+)*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let memory = null;
let dirty = false;

function storage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function load() {
  if (memory) return memory;
  memory = new Map();
  try {
    const parsed = JSON.parse(storage()?.getItem(PRODUCT_REFS_KEY) ?? 'null');
    if (parsed?.version === 1 && Array.isArray(parsed.refs)) {
      for (const entry of parsed.refs.slice(-MAX_REFS)) {
        if (Array.isArray(entry) && isRef(entry[0], entry[1])) memory.set(entry[0], entry[1]);
      }
    }
  } catch {
    // Corrupt or blocked storage: start empty.
  }
  return memory;
}

function isRef(id, slug) {
  return (
    typeof id === 'string' &&
    id.length <= 160 &&
    STABLE_ID.test(id) &&
    typeof slug === 'string' &&
    slug.length <= 160 &&
    SLUG.test(slug)
  );
}

function persist() {
  if (!dirty) return;
  dirty = false;
  try {
    storage()?.setItem(
      PRODUCT_REFS_KEY,
      JSON.stringify({ version: 1, refs: [...load().entries()] }),
    );
  } catch {
    // Storage full or blocked: references live for this page only.
  }
}

let scheduled = false;
function schedulePersist() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    persist();
  });
}

/** Records products (anything with `id` and `slug`). */
export function rememberProductRefs(products) {
  const refs = load();
  for (const product of products) {
    if (!product || !isRef(product.id, product.slug)) continue;
    if (refs.get(product.id) === product.slug) {
      refs.delete(product.id);
      refs.set(product.id, product.slug);
      continue;
    }
    refs.delete(product.id);
    refs.set(product.id, product.slug);
    dirty = true;
  }
  while (refs.size > MAX_REFS) {
    refs.delete(refs.keys().next().value);
    dirty = true;
  }
  if (dirty) schedulePersist();
}

export function slugForProduct(id) {
  return typeof id === 'string' ? (load().get(id) ?? null) : null;
}

/** Test helper: forget the in-memory copy so the next read comes from storage. */
export function resetProductRefsForTests() {
  memory = null;
  dirty = false;
}
