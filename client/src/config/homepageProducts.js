/**
 * Homepage Phase 05 configuration — New Arrivals & Bestsellers.
 *
 * Phase 19B: with the live catalogue (production) the shelves are filled by the API
 * (`view=new-arrivals`, `view=bestsellers` — the latter an editorial ranking, never sales data);
 * see `hooks/useHomepageShelf.js`. The illustrative mock pieces are used in development only.
 */
import bestsellersCampaign from '../assets/campaigns/bestsellers-campaign.webp';
import { mockProducts } from '../data/mock/catalogue.js';
import { isLiveCatalogue } from '../services/catalogue/source.js';

const fixtureProducts = (predicate) =>
  isLiveCatalogue ? Object.freeze([]) : Object.freeze(mockProducts.filter(predicate));

export const newArrivalsConfig = Object.freeze({
  id: 'new-arrivals',
  eyebrow: 'The Latest Edit',
  heading: 'New & Noteworthy.',
  supporting: 'A new expression of timeless elegance.',
  action: {
    label: 'View All New Arrivals',
    to: '/new-arrivals',
  },
  live: Object.freeze({ scope: { newArrivalOnly: true }, sort: 'newest', pageSize: 8 }),
  products: fixtureProducts((product) => product.newArrival),
});

export const bestsellersConfig = Object.freeze({
  id: 'bestsellers',
  eyebrow: isLiveCatalogue ? 'The Editor’s Edit' : 'The Most Loved',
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
  // Curated view only: the API returns ranked products alone, in ascending editorial rank.
  // Fewer than two ranked products show fewer cards; unranked products never fill the gap.
  live: Object.freeze({
    scope: { bestsellerOnly: true },
    sort: 'bestselling',
    pageSize: 2,
    rankingSource: 'editorial',
  }),
  products: fixtureProducts((product) => product.bestseller),
});
