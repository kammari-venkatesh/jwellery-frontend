import { resolveBagLine } from './resolveBag.js';

/**
 * Account bag resolution (Phase 19C). The Phase 17 server cart is authoritative for status,
 * unit price, available quantity, the merchandise subtotal and whether checkout may proceed.
 * The catalogue lookup only supplies presentation (name, option summary, image, link) because
 * cart lines carry no product name or slug (backend contract gap, see
 * `docs/CUSTOMER_COMMERCE_ARCHITECTURE.md`). Returns the same shape as `resolveBag`.
 *
 * Statuses: `available`; `unavailable` (sold out, inactive, or `quantity-unavailable` with
 * `limitedTo` set to the quantity that can still be bought); `removed`.
 */
const STATUS = {
  available: 'available',
  'quantity-unavailable': 'unavailable',
  unavailable: 'unavailable',
  removed: 'removed',
};

export function resolveAccountBag(cart, lookup) {
  const items = (cart?.lines ?? []).map((serverLine) => {
    const line = {
      productId: serverLine.productId,
      variantId: serverLine.variantId,
      quantity: serverLine.quantity,
      options: {},
      addedAt: 0,
    };
    const display = resolveBagLine(line, lookup);
    const known = display.status !== 'pending' && display.status !== 'unverified';
    const status = STATUS[serverLine.status] ?? 'unavailable';
    const unitPrice = status === 'available' ? serverLine.unitPricePaise : null;
    const lineTotal = unitPrice === null ? null : unitPrice * serverLine.quantity;
    const cataloguePrice = display.unitPrice;
    return {
      ...display,
      name: known
        ? display.name
        : display.status === 'pending'
          ? display.name
          : 'Piece in your bag',
      status,
      serverStatus: serverLine.status,
      limitedTo: serverLine.status === 'quantity-unavailable' ? serverLine.availableQuantity : null,
      unitPrice,
      lineTotal: Number.isSafeInteger(lineTotal) ? lineTotal : null,
      // The catalogue page may have shown an older price; the bag always shows the server's.
      priceChanged:
        unitPrice !== null && Number.isSafeInteger(cataloguePrice) && cataloguePrice !== unitPrice,
    };
  });
  const availableItems = items.filter((item) => item.status === 'available');
  const blocked = items.filter((item) => item.status !== 'available');
  return {
    items,
    subtotal: cart?.merchandiseSubtotalPaise ?? null,
    itemCount: items.reduce((sum, item) => sum + item.line.quantity, 0),
    availableCount: availableItems.reduce((sum, item) => sum + item.line.quantity, 0),
    blockedCount: blocked.length,
    pendingCount: 0,
    unverifiedCount: 0,
    priceChangedCount: items.filter((item) => item.priceChanged).length,
    authoritative: true,
    checkoutReady:
      items.length > 0 && cart.valid === true && cart.merchandiseSubtotalPaise !== null,
  };
}
