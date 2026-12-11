import { createContext, useContext } from 'react';

/**
 * Shared guest shopping bag (Phase 10 foundation, Phase 11 contract) — client state only.
 *
 * A line holds identity, never display data or prices:
 *   { productId, variantId, options, quantity, addedAt }
 * Names, images, current prices and availability are resolved from the catalogue at render time
 * (`services/bag`), so a stale stored price can never be shown. The server re-prices and
 * validates everything at checkout (Phase 17); the frontend price is illustrative.
 *
 * Quantity policy: one line per variant. Adding a variant already in the bag increases that
 * line, up to MAX_LINE_QUANTITY (a demonstration safeguard, NOT verified inventory). Different
 * variants of the same product are separate lines. Quantities are positive integers; anything
 * else is rejected and leaves the bag unchanged. Lines are only removed by an explicit remove.
 *
 * Persistence (guest): localStorage key `ayra:bag:v2`, envelope `{ version: 2, lines }`. The
 * Phase 10 sessionStorage key `ayra:bag:v1` (a bare array) is migrated once, then removed.
 * Unknown versions are discarded, never guessed at.
 */
export const BAG_STORAGE_KEY = 'ayra:bag:v2';
export const LEGACY_BAG_STORAGE_KEY = 'ayra:bag:v1';
export const BAG_STORAGE_VERSION = 2;
export const MAX_LINE_QUANTITY = 10;
export const MAX_LINES = 50;
const MAX_ID_LENGTH = 160;
/**
 * Catalogue identifiers are opaque (owner decision): the same shape as the backend's
 * `stableId` (`backend/src/models/catalogueFields.js`), with no assumption that a variant id is
 * derived from its product id. Whether the variant belongs to the product is checked against
 * the catalogue record (`services/bag/resolveBag.js` → `checkAddable` / `resolveBagLine`), never
 * inferred from the id text.
 */
const ID_PATTERN = /^[a-z0-9]+(?:-+[a-z0-9]+)*$/;

export const BagContext = createContext(null);

/** Well-formed opaque identifiers (shape only; catalogue association is checked elsewhere). */
export function isValidIdentity(productId, variantId) {
  if (typeof productId !== 'string' || typeof variantId !== 'string') return false;
  if (productId.length > MAX_ID_LENGTH || variantId.length > MAX_ID_LENGTH) return false;
  return ID_PATTERN.test(productId) && ID_PATTERN.test(variantId);
}

/** A quantity the bag accepts: a positive safe integer (clamped to the maximum elsewhere). */
export function isValidQuantity(quantity) {
  return Number.isSafeInteger(quantity) && quantity >= 1;
}

function cleanOptions(options) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return null;
  const entries = Object.entries(options).filter(
    ([key, value]) => typeof key === 'string' && typeof value === 'string',
  );
  return Object.fromEntries(entries);
}

function isValidLine(line) {
  return (
    line !== null &&
    typeof line === 'object' &&
    isValidIdentity(line.productId, line.variantId) &&
    isValidQuantity(line.quantity) &&
    line.quantity <= MAX_LINE_QUANTITY &&
    cleanOptions(line.options) !== null
  );
}

/**
 * Parses stored JSON defensively. Accepts the v2 envelope and the legacy v1 bare array; any
 * other shape or version yields an empty bag. Malformed lines are dropped, duplicates merged.
 */
export function parseStoredBag(raw) {
  try {
    const parsed = JSON.parse(raw ?? 'null');
    let source;
    if (Array.isArray(parsed)) source = parsed;
    else if (parsed && typeof parsed === 'object' && parsed.version === BAG_STORAGE_VERSION) {
      source = Array.isArray(parsed.lines) ? parsed.lines : [];
    } else return [];
    const lines = [];
    for (const line of source.filter(isValidLine)) {
      const existing = lines.find((entry) => entry.variantId === line.variantId);
      if (existing) {
        existing.quantity = Math.min(MAX_LINE_QUANTITY, existing.quantity + line.quantity);
      } else if (lines.length < MAX_LINES) {
        lines.push({
          productId: line.productId,
          variantId: line.variantId,
          options: cleanOptions(line.options),
          quantity: line.quantity,
          addedAt: Number.isSafeInteger(line.addedAt) ? line.addedAt : 0,
        });
      }
    }
    return lines;
  } catch {
    return [];
  }
}

/** The stored form: identity and quantity only (no prices, names or personal data). */
export function serializeBag(lines) {
  return JSON.stringify({
    version: BAG_STORAGE_VERSION,
    lines: lines.map(({ productId, variantId, options, quantity, addedAt }) => ({
      productId,
      variantId,
      options,
      quantity,
      addedAt,
    })),
  });
}

/**
 * Pure add. Returns { lines, result } where result.status is
 * 'added' (new line) · 'incremented' (existing line) · 'limit' (already at the maximum, or the
 * bag is full) · 'invalid' (bad identity or quantity). Availability is checked by the caller
 * against the catalogue before adding (`services/bag` `checkAddable`).
 */
export function addLine(lines, { productId, variantId, options = {}, quantity = 1 }, now = 0) {
  if (!isValidIdentity(productId, variantId) || !isValidQuantity(quantity)) {
    return { lines, result: { status: 'invalid' } };
  }
  const index = lines.findIndex((line) => line.variantId === variantId);
  if (index === -1) {
    if (lines.length >= MAX_LINES) return { lines, result: { status: 'limit' } };
    const line = {
      productId,
      variantId,
      options: cleanOptions(options) ?? {},
      quantity: Math.min(MAX_LINE_QUANTITY, quantity),
      addedAt: now,
    };
    return { lines: [...lines, line], result: { status: 'added', line } };
  }
  const current = lines[index];
  if (current.quantity >= MAX_LINE_QUANTITY) {
    return { lines, result: { status: 'limit', line: current } };
  }
  const line = { ...current, quantity: Math.min(MAX_LINE_QUANTITY, current.quantity + quantity) };
  const next = lines.slice();
  next[index] = line;
  return { lines: next, result: { status: 'incremented', line } };
}

export function removeLine(lines, variantId) {
  const next = lines.filter((line) => line.variantId !== variantId);
  return next.length === lines.length ? lines : next;
}

/**
 * Sets a line's quantity. Invalid values (zero, negative, fractional, non-numeric) leave the bag
 * unchanged — removal is always an explicit `removeLine`. Values above the maximum are clamped.
 */
export function setLineQuantity(lines, variantId, quantity) {
  if (!isValidQuantity(quantity)) return lines;
  const amount = Math.min(MAX_LINE_QUANTITY, quantity);
  let changed = false;
  const next = lines.map((line) => {
    if (line.variantId !== variantId || line.quantity === amount) return line;
    changed = true;
    return { ...line, quantity: amount };
  });
  return changed ? next : lines;
}

export function countItems(lines) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

/** Bag access. Throws outside BagProvider so a missing provider is caught early. */
export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error('useBag must be used inside BagProvider.');
  return ctx;
}

/** Optional access for components that may render without the storefront shell (header tests). */
export function useOptionalBag() {
  return useContext(BagContext);
}
