/**
 * Delivery options are data-driven. None are configured yet: there are no confirmed carriers,
 * rates, delivery times, free-delivery thresholds or serviceable PIN codes, so nothing is shown
 * as if it were. When the shipping-quote API exists (Phase 17), `getDeliveryOptions` will call it
 * and return `{ status: 'available', options: [{ id, label, description, charge }] }`
 * (charge in integer paise, null when not yet known).
 */
export const DELIVERY_OPTIONS = Object.freeze([]);

export function getDeliveryOptions(_address, options = DELIVERY_OPTIONS) {
  if (!options.length) return { status: 'not-configured', options: [] };
  return { status: 'available', options };
}
