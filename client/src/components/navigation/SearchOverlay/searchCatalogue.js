/**
 * Local, in-memory search over ILLUSTRATIVE mock data (Phase 02). Not a search service and
 * not real inventory. Replaced by the catalogue search API in a later phase.
 */
import { listDestinations, primaryNavigation } from '../../../config/navigation.js';
import { mockProducts } from '../../../data/mock/catalogue.js';

const PRODUCT_CATEGORY = {
  'demo-ring-01': 'Rings',
  'demo-necklace-01': 'Necklaces',
  'demo-earrings-01': 'Earrings',
  'demo-bracelet-01': 'Bracelets',
};

export const MAX_RESULTS = 6;

function fold(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

/** Crude plural folding is enough for the demo vocabulary ("rings" → "ring"). */
function stem(word) {
  return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;
}

function words(text) {
  return fold(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);
}

export function tokenize(query) {
  return words(query);
}

function matchesAll(text, tokens) {
  const haystack = words(text);
  return tokens.every((token) => haystack.some((word) => word.startsWith(token)));
}

const products = mockProducts.map((product) => ({
  id: product.id,
  name: product.name,
  material: product.material,
  category: product.category ?? PRODUCT_CATEGORY[product.id] ?? '',
  price: product.price,
  image: product.images[0].src,
  available: product.available,
  to: product.href ?? `/products/${product.id}`,
}));

const utilityPaths = new Set(['/account', '/wishlist', '/bag']);
const destinations = listDestinations().filter((d) => !utilityPaths.has(d.to));

export const popularCategories = primaryNavigation
  .filter((item) => item.menu && item.to.startsWith('/shop/'))
  .map(({ id, label, to }) => ({ id, label, to }));

export const suggestedProducts = products.slice(0, 4);

export function searchCatalogue(query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { products: [], links: [], total: 0 };
  const productHits = products.filter((p) =>
    matchesAll(`${p.name} ${p.material} ${p.category}`, tokens),
  );
  const linkHits = destinations.filter((d) => matchesAll(d.label, tokens));
  return {
    products: productHits.slice(0, MAX_RESULTS),
    links: linkHits.slice(0, MAX_RESULTS),
    total: productHits.length + linkHits.length,
  };
}

/** Splits `text` into segments, marking words that start with a query token. */
export function highlight(text, query) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [{ text, match: false }];
  return text
    .split(/(\s+)/)
    .filter((part) => part !== '')
    .map((part) => {
      const word = words(part)[0];
      const match = Boolean(word) && tokens.some((token) => word.startsWith(token));
      return { text: part, match };
    });
}
