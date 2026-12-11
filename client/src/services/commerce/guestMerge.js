/**
 * Retry-safe guest → account merge (Phase 17 `POST /me/cart/merge`, `POST /me/wishlist/merge`).
 * Pure functions plus a small sessionStorage record for an operation awaiting acknowledgement.
 *
 * Rules (backend contract):
 * - Send identity and quantity only (no prices, options or timestamps).
 * - One operation = one `Idempotency-Key` + one canonical payload. An ambiguous outcome
 *   (network failure, timeout, 5xx) is retried with the SAME key and payload; the server replays
 *   the original acknowledgement. A different payload under a key would conflict (409).
 * - Guest data changes only after an acknowledgement: subtract `acceptedQuantity` from a guest
 *   line that is unchanged since the request snapshot; keep rejected lines and any line the
 *   guest changed meanwhile. Wishlist `accepted` / `already-present` remove the guest save.
 */
export const MERGE_RECORD_KEY = 'ayra:commerce-merge:v1';
export const MAX_MERGE_ATTEMPTS = 3;
export const MERGE_LINE_LIMIT = 50;
export const MERGE_WISHLIST_LIMIT = 200;

/** Canonical bag payload (≤ 50 lines, the backend's request limit). */
export function bagMergePayload(guestLines) {
  return guestLines
    .slice(0, MERGE_LINE_LIMIT)
    .map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity }));
}

export function wishlistMergePayload(guestIds) {
  return [...guestIds].slice(0, MERGE_WISHLIST_LIMIT);
}

export function newMergeKey(prefix, random = globalThis.crypto) {
  const id =
    typeof random?.randomUUID === 'function'
      ? random.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}:${id}`;
}

/**
 * Remaining guest bag after an acknowledgement. `snapshot` is the payload that was sent; a guest
 * line whose quantity differs from its snapshot was changed concurrently and is kept whole.
 */
export function applyBagAcknowledgements(currentLines, snapshot, acknowledgements) {
  const sent = new Map(snapshot.map((line) => [line.variantId, line]));
  const acks = new Map(
    acknowledgements
      .filter((ack) => ack && typeof ack.variantId === 'string')
      .map((ack) => [ack.variantId, ack]),
  );
  const remaining = [];
  const outcomes = [];
  for (const line of currentLines) {
    const request = sent.get(line.variantId);
    const ack = acks.get(line.variantId);
    if (!request || !ack) {
      remaining.push(line);
      continue;
    }
    const unchanged = request.productId === line.productId && request.quantity === line.quantity;
    const accepted = Number.isSafeInteger(ack.acceptedQuantity)
      ? Math.max(0, Math.min(ack.acceptedQuantity, line.quantity))
      : 0;
    outcomes.push({
      productId: line.productId,
      variantId: line.variantId,
      status: ack.status,
      reason: ack.reason ?? null,
      requestedQuantity: request.quantity,
      acceptedQuantity: accepted,
    });
    if (!unchanged || accepted === 0) remaining.push(line);
    else if (accepted < line.quantity)
      remaining.push({ ...line, quantity: line.quantity - accepted });
  }
  return { remaining, outcomes };
}

export function applyWishlistAcknowledgements(currentIds, snapshot, acknowledgements) {
  const sent = new Set(snapshot);
  const confirmed = new Set(
    acknowledgements
      .filter((ack) => ack && (ack.status === 'accepted' || ack.status === 'already-present'))
      .map((ack) => ack.productId),
  );
  const remaining = [...currentIds].filter((id) => !(sent.has(id) && confirmed.has(id)));
  const rejected = acknowledgements.filter((ack) => ack?.status === 'rejected');
  return { remaining, rejected };
}

/** A concise, honest summary of what the merge did (null when nothing needs saying). */
export function describeMerge({ bagOutcomes = [], wishlistRejected = [] }) {
  const adjusted = bagOutcomes.filter((item) => item.status === 'adjusted').length;
  const rejected = bagOutcomes.filter((item) => item.status === 'rejected').length;
  const added = bagOutcomes.filter((item) => item.acceptedQuantity > 0).length;
  const parts = [];
  if (added) parts.push(`${added} ${added === 1 ? 'piece was' : 'pieces were'} added to your bag`);
  if (adjusted) {
    parts.push(
      `${adjusted === 1 ? 'one quantity was' : `${adjusted} quantities were`} reduced to what is available or allowed`,
    );
  }
  if (rejected) {
    parts.push(
      `${rejected === 1 ? 'one piece' : `${rejected} pieces`} could not be added and ${
        rejected === 1 ? 'stays' : 'stay'
      } on this device`,
    );
  }
  if (wishlistRejected.length) {
    parts.push(
      `${wishlistRejected.length === 1 ? 'one saved piece is' : `${wishlistRejected.length} saved pieces are`} no longer available to save`,
    );
  }
  if (!parts.length) return null;
  const text = parts.join('; ');
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

/* ---------------------------------------------------- pending operation (sessionStorage) */

function area() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

const isRecord = (value) =>
  value &&
  typeof value === 'object' &&
  typeof value.customerId === 'string' &&
  typeof value.key === 'string' &&
  Array.isArray(value.payload);

/** Pending operations: `{ bag?: {customerId,key,payload,attempts}, wishlist?: {...} }`. */
export function readPendingMerges() {
  try {
    const parsed = JSON.parse(area()?.getItem(MERGE_RECORD_KEY) ?? 'null');
    if (!parsed || typeof parsed !== 'object') return {};
    return {
      bag: isRecord(parsed.bag) ? parsed.bag : undefined,
      wishlist: isRecord(parsed.wishlist) ? parsed.wishlist : undefined,
    };
  } catch {
    return {};
  }
}

export function writePendingMerge(kind, record) {
  const next = { ...readPendingMerges(), [kind]: record ?? undefined };
  try {
    if (!next.bag && !next.wishlist) area()?.removeItem(MERGE_RECORD_KEY);
    else area()?.setItem(MERGE_RECORD_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: the operation is retried in memory for this page only
  }
}

/** Ambiguous outcomes may have reached the server: retry with the same key and payload. */
export function isAmbiguousFailure(error) {
  if (!error) return false;
  if (['NETWORK_ERROR', 'TIMEOUT'].includes(error.code)) return true;
  return Number.isInteger(error.status) && error.status >= 500;
}
