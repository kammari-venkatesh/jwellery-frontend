const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats an integer amount in paise as Indian Rupees with Indian digit grouping
 * (₹1,25,000). Money is stored and passed as integer paise to avoid floating-point error.
 * Render the result in Inter (Marcellus has no ₹ glyph).
 */
export function formatPrice(paise) {
  if (!Number.isInteger(paise)) throw new TypeError('formatPrice expects integer paise.');
  return formatter.format(paise / 100);
}
