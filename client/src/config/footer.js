/**
 * Storefront Phase 08 editorial luxury footer configuration.
 *
 * Uses existing routes and honest PREVIEW_PATHS only. Omits unverified store addresses,
 * telephone numbers, support emails, or unverified social accounts (PROJECT_REQUIREMENTS B1, B10).
 */
export const footerConfig = Object.freeze({
  id: 'site-footer',
  tagline: 'Fine jewellery composed with warmth, proportion and enduring restraint.',
  backToTopLabel: 'Back to top',
  copyrightNotice: 'Preview storefront — temporary brand name and illustrative catalogue.',
  columns: Object.freeze([
    {
      id: 'collections',
      title: 'Collections',
      links: Object.freeze([
        { label: 'New Arrivals', to: '/new-arrivals' },
        { label: 'Signature Collection', to: '/collections/signature' },
        { label: 'Everyday Gold', to: '/collections/everyday-gold' },
        { label: 'Modern Heirlooms', to: '/collections/modern-heirlooms' },
        { label: 'The Art of Gifting', to: '/gifting' },
      ]),
    },
    {
      id: 'categories',
      title: 'Categories',
      links: Object.freeze([
        { label: 'Rings', to: '/shop/rings' },
        { label: 'Earrings', to: '/shop/earrings' },
        { label: 'Necklaces', to: '/shop/necklaces' },
        { label: 'Bracelets', to: '/shop/bracelets' },
        { label: 'Style Edit', to: '/lookbook' },
      ]),
    },
    {
      id: 'client-care',
      title: 'Client Care',
      links: Object.freeze([
        { label: 'Quality & Materials', to: '/care' },
        { label: 'Delivery & Packaging', to: '/shipping-info' },
        { label: 'Shopping & Payments', to: '/payment-info' },
        { label: 'Personal Assistance', to: '/assistance' },
      ]),
    },
    {
      id: 'house',
      title: 'The House',
      links: Object.freeze([
        { label: 'Our Brand Story', to: '/story' },
        { label: 'Wedding Jewellery', to: '/occasions/wedding' },
        { label: 'Everyday Jewellery', to: '/occasions/everyday' },
        { label: 'Celebrations', to: '/occasions/celebrations' },
      ]),
    },
  ]),
  legalLinks: Object.freeze([
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Use', to: '/terms' },
    { label: 'Cookie Preferences', to: '/cookies' },
    { label: 'Accessibility', to: '/accessibility' },
  ]),
});
