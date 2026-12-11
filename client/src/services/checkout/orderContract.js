import { normalizeMobile } from './validation.js';

/**
 * The order request the storefront will send to `POST /api/orders` in Phase 17. Built only in
 * memory and never sent, stored or logged in this phase. Lines carry identity and quantity only:
 * the server prices them (client prices are never authoritative).
 */
export function buildOrderRequest({ lines, contact, address, deliveryOptionId = null }) {
  return {
    version: 1,
    lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
    contact: {
      fullName: contact.fullName.trim(),
      email: contact.email.trim().toLowerCase(),
      mobile: normalizeMobile(contact.mobile),
    },
    deliveryAddress: {
      line1: address.line1.trim(),
      line2: address.line2.trim() || null,
      city: address.city.trim(),
      state: address.state,
      pinCode: address.pinCode.trim(),
      country: address.country,
    },
    deliveryOptionId,
    payment: { status: 'not-connected' },
  };
}

/**
 * The Phase 17 checkout validation body (`POST /checkout/quote`): identity, quantity, contact and
 * address only. Used for a side-effect-free check; it never creates an order.
 */
export function buildQuoteRequest(input) {
  const { lines, contact, deliveryAddress } = buildOrderRequest(input);
  return { lines, contact, deliveryAddress };
}
