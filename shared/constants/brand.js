/**
 * Approved brand palette. Must stay identical to styles/tokens.css
 * (enforced by tests/tokens.test.js). Do not change without approval.
 */
export const BRAND_COLORS = Object.freeze([
  {
    name: 'Warm Ivory',
    token: '--color-ivory',
    hex: '#FAF8F3',
    usage: 'Primary storefront background',
  },
  {
    name: 'Soft Sand',
    token: '--color-sand',
    hex: '#E9DFD0',
    usage: 'Secondary backgrounds and subtle surfaces',
  },
  {
    name: 'Champagne Gold',
    token: '--color-champagne',
    hex: '#B69B69',
    usage: 'Premium accents and decorative details',
  },
  {
    name: 'Deep Charcoal',
    token: '--color-charcoal',
    hex: '#302A24',
    usage: 'Primary text and strong actions',
  },
  { name: 'Pure White', token: '--color-white', hex: '#FFFFFF', usage: 'Supporting surfaces' },
]);

export const BRAND_FONTS = Object.freeze({
  display: Object.freeze({ family: 'Marcellus', weights: Object.freeze([400]) }),
  body: Object.freeze({ family: 'Inter', weights: Object.freeze([400, 500, 600]) }),
});
