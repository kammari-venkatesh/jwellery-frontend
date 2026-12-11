import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  findVariantById,
  getGalleryForSelection,
  getOptionValueState,
  getPriceDisplay,
  getPurchaseState,
  initialSelection,
  normalizeSelection,
} from '../services/product';

const VARIANT_PARAM = 'variant';

/**
 * Variant selection state for one product, synchronised with `?variant=<id>`:
 * - a valid deep link selects that exact variant; an unknown id is dropped from the URL (the
 *   product itself stays; nothing is substituted);
 * - a complete selection writes its variant id (history `replace`, no scroll jump), an
 *   incomplete one removes it, so shared links always describe a real variant;
 * - back/forward to a different `?variant=` re-applies it.
 */
export function useProductSelection(detail) {
  const [searchParams, setSearchParams] = useSearchParams();
  const variantParam = searchParams.get(VARIANT_PARAM);
  const [selection, setSelection] = useState(() =>
    normalizeSelection(detail, initialSelection(detail, variantParam)),
  );

  const price = useMemo(() => getPriceDisplay(detail, selection), [detail, selection]);
  const purchaseState = useMemo(() => getPurchaseState(detail, selection), [detail, selection]);
  const gallery = useMemo(() => getGalleryForSelection(detail, selection), [detail, selection]);
  const resolvedId = price.variant?.id ?? null;

  // URL → selection (deep links, back/forward).
  const [lastParam, setLastParam] = useState(variantParam);
  if (lastParam !== variantParam) {
    setLastParam(variantParam);
    const linked = findVariantById(detail, variantParam);
    if (linked && linked.id !== resolvedId) setSelection({ ...linked.options });
  }

  // Selection → URL.
  useEffect(() => {
    const current = searchParams.get(VARIANT_PARAM);
    if (current === resolvedId || (current === null && resolvedId === null)) return;
    const next = new URLSearchParams(searchParams);
    if (resolvedId) next.set(VARIANT_PARAM, resolvedId);
    else next.delete(VARIANT_PARAM);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  }, [resolvedId, searchParams, setSearchParams]);

  const selectOption = useCallback((optionId, value) => {
    setSelection((prev) => (prev[optionId] === value ? prev : { ...prev, [optionId]: value }));
  }, []);

  const getValueState = useCallback(
    (optionId, value) => getOptionValueState(detail, selection, optionId, value),
    [detail, selection],
  );

  return { selection, selectOption, getValueState, price, purchaseState, gallery };
}
