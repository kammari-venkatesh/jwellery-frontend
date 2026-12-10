/**
 * Brand identity used by the storefront. Change it here only; components read it from this
 * module and never hardcode it.
 *
 * - `name`: the full name, for page titles, accessible labels and legal lines.
 * - `wordmark`: the large display mark (opening animation, header logo, footer band).
 * - `descriptor`: the small line set beneath the wordmark in the header and the opening.
 */
export const brand = Object.freeze({
  name: 'Ayra Artificial Jewellery',
  wordmark: 'AYRA',
  descriptor: 'Artificial Jewellery',
  /** Appended to page titles: "Rings · Ayra Artificial Jewellery". */
  titleSeparator: ' · ',
  homeTitle: 'Ayra Artificial Jewellery',
});

export function pageTitle(label) {
  return label ? `${label}${brand.titleSeparator}${brand.name}` : brand.homeTitle;
}
