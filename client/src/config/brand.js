/**
 * Brand identity used by the storefront. TEMPORARY: "SIGMA" is a placeholder name until the
 * final brand identity is provided (PROJECT_REQUIREMENTS B1). Change it here only; components
 * read it from this module and never hardcode it.
 */
export const brand = Object.freeze({
  name: 'SIGMA',
  /** Appended to page titles: "Rings · SIGMA". */
  titleSeparator: ' · ',
  homeTitle: 'SIGMA · Jewellery',
});

export function pageTitle(label) {
  return label ? `${label}${brand.titleSeparator}${brand.name}` : brand.homeTitle;
}
