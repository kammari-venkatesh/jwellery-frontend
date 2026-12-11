/**
 * Approved AYRA brand identity and Champagne & Ivory surface metadata for the Admin portal.
 * Colours and font stacks align with `@jewellery/shared/styles/tokens.css`.
 */
export const adminBrand = Object.freeze({
  wordmark: 'AYRA',
  descriptor: 'Artificial Jewellery',
  portalTitle: 'Operations Admin',
  fullName: 'Ayra Artificial Jewellery Operations',
  titleSeparator: ' · ',
  approvedMarket: 'India',
  approvedCurrency: 'INR',
  guestCheckoutEnabled: true,
});

/** Formats a page `<title>` string matching AYRA conventions. */
export function adminPageTitle(sectionTitle) {
  return sectionTitle
    ? `${sectionTitle}${adminBrand.titleSeparator}${adminBrand.fullName}`
    : adminBrand.fullName;
}
