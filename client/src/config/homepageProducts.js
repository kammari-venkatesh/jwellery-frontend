/**
 * Homepage Phase 05 configuration — New Arrivals & Bestsellers.
 * All products are sourced by ID/filter from the centralized mock catalogue.
 */
import bestsellersCampaign from '../assets/campaigns/bestsellers-campaign.webp';
import { mockProducts } from '../data/mock/catalogue.js';

export const newArrivalsConfig = Object.freeze({
  id: 'new-arrivals',
  eyebrow: 'The Latest Edit',
  heading: 'New & Noteworthy.',
  supporting: 'A new expression of timeless elegance.',
  action: {
    label: 'View All New Arrivals',
    to: '/new-arrivals',
  },
  products: Object.freeze(mockProducts.filter((product) => product.newArrival)),
});

export const bestsellersConfig = Object.freeze({
  id: 'bestsellers',
  eyebrow: 'The Most Loved',
  heading: 'Forever Favourites.',
  supporting: 'Discover pieces worth returning to.',
  action: {
    label: 'Explore the Collection',
    to: '/collections/signature',
  },
  campaign: Object.freeze({
    src: bestsellersCampaign,
    alt: 'Editorial portrait wearing an 18k gold diamond solitaire ring, pendant necklace and drop earrings in warm natural light',
    width: 756,
    height: 1008,
  }),
  products: Object.freeze(mockProducts.filter((product) => product.bestseller)),
});
