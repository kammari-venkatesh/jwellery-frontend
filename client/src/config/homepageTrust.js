/**
 * Homepage Phase 07 configuration — Customer Trust & Brand Experience ("The Details That Matter.").
 *
 * Strictly contains neutral customer information categories and configurable policy destinations
 * without unverified commercial claims, certifications, shipping guarantees, or invented support contacts.
 */
export const homepageTrustConfig = Object.freeze({
  id: 'brand-experience',
  eyebrow: 'Thoughtfully Considered',
  heading: 'The Details That Matter.',
  items: Object.freeze([
    {
      id: 'quality-materials',
      icon: 'Gem',
      title: 'Quality & Materials',
      summary: 'Materials, setting proportions and care notes curated for each piece.',
      to: '/care',
    },
    {
      id: 'delivery-packaging',
      icon: 'Package',
      title: 'Delivery & Packaging',
      summary: 'Presentation packaging and dispatch details confirmed during checkout.',
      to: '/shipping-info',
    },
    {
      id: 'shopping-payments',
      icon: 'ShieldCheck',
      title: 'Shopping & Payments',
      summary: 'Clear item pricing and available payment methods presented before confirmation.',
      to: '/payment-info',
    },
    {
      id: 'personal-assistance',
      icon: 'Headphones',
      title: 'Personal Assistance',
      summary: 'Guidance for sizing, gifting choices and piece care when you need support.',
      to: '/assistance',
    },
  ]),
});
