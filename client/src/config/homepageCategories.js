/**
 * Homepage Phase 04 — Shop by Category configuration.
 * All imagery is illustrative editorial photography (3:4 portrait aspect ratio).
 */
import bracelets from '../assets/categories/category-bracelets.webp';
import earrings from '../assets/categories/category-earrings.webp';
import necklaces from '../assets/categories/category-necklaces.webp';
import rings from '../assets/categories/category-rings.webp';

export const homepageCategorySection = Object.freeze({
  id: 'shop-by-category',
  eyebrow: 'Find Your Signature',
  heading: 'Discover Your Style.',
  supporting: 'Pieces for every expression of you.',
  categories: Object.freeze([
    {
      id: 'rings',
      name: 'Rings',
      to: '/shop/rings',
      image: rings,
      alt: '18k gold diamond solitaire ring and sculpted band resting on warm travertine stone',
      width: 896,
      height: 1152,
    },
    {
      id: 'earrings',
      name: 'Earrings',
      to: '/shop/earrings',
      image: earrings,
      alt: 'Sculptural 18k champagne-gold and pavé diamond drop earrings on cream silk',
      width: 896,
      height: 1152,
    },
    {
      id: 'necklaces',
      name: 'Necklaces',
      to: '/shop/necklaces',
      image: necklaces,
      alt: 'Delicate 18k yellow gold chain necklace with a solitaire diamond pendant over linen',
      width: 896,
      height: 1152,
    },
    {
      id: 'bracelets',
      name: 'Bracelets',
      to: '/shop/bracelets',
      image: bracelets,
      alt: '18k gold and brilliant-cut diamond tennis bracelet arranged on warm ivory stone',
      width: 896,
      height: 1152,
    },
  ]),
});
