const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
// Server amounts are exact paise: a non-whole-rupee amount is shown to the paisa, never rounded.
const paiseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an integer amount in paise as Indian Rupees with Indian digit grouping
 * (₹1,25,000). Money is stored and passed as integer paise to avoid floating-point error.
 * Render the result in Inter (Marcellus has no ₹ glyph).
 */
export function formatPrice(paise) {
  if (!Number.isInteger(paise)) throw new TypeError('formatPrice expects integer paise.');
  return (paise % 100 === 0 ? formatter : paiseFormatter).format(paise / 100);
}
