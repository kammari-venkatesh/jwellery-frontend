import { useCallback, useEffect, useState } from 'react';

import { commerceApi as defaultApi } from '../services/commerce/commerceApi.js';

/**
 * Fresh checkout validation (`POST /checkout/quote`) for one request body. Runs once per
 * distinct body while `enabled` (no polling); a cached result is never treated as current after
 * the body changes. The request has no side effects: no order, no reservation, no payment.
 */
export function useCheckoutQuote(body, { enabled, api = defaultApi, withSession } = {}) {
  const key = enabled && body ? JSON.stringify(body) : null;
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState({ key: null, attempt: -1, quote: null, error: null });

  useEffect(() => {
    if (!key) return undefined;
    let active = true;
    const run = () => api.quote(JSON.parse(key));
    (withSession ? withSession(run) : run()).then(
      (quote) => active && setSettled({ key, attempt, quote, error: null }),
      (error) => active && setSettled({ key, attempt, quote: null, error }),
    );
    return () => {
      active = false;
    };
  }, [key, attempt, api, withSession]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  if (!key) return { status: 'idle', quote: null, error: null, retry };
  if (settled.key !== key || settled.attempt !== attempt) {
    return { status: 'loading', quote: null, error: null, retry };
  }
  return settled.error
    ? { status: 'error', quote: null, error: settled.error, retry }
    : { status: 'ready', quote: settled.quote, error: null, retry };
}

/** Server checkout lines compared with what the bag displayed: price and availability changes. */
export function compareQuote(quote, items) {
  const shown = new Map(items.map((item) => [item.key, item]));
  return quote.lines.map((line) => {
    const item = shown.get(line.variantId);
    const shownPrice = item?.unitPrice ?? null;
    // The quote's own display metadata names a line the bag could not (for example a guest
    // line the catalogue has not answered for). It is presentation only.
    return {
      key: line.variantId,
      name: line.display?.name ?? item?.name ?? 'Piece',
      summary: line.display ? (line.variantDescription ?? '') : (item?.summary ?? ''),
      quantity: line.quantity,
      status: line.status,
      availableQuantity: line.availableQuantity,
      unitPricePaise: line.unitPricePaise,
      shownPricePaise: shownPrice,
      priceChanged:
        line.unitPricePaise !== null && shownPrice !== null && shownPrice !== line.unitPricePaise,
    };
  });
}
