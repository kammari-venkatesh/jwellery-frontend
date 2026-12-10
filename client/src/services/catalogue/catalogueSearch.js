/**
 * Case-insensitive, whitespace-normalized, deterministic local search scoring over catalogue fields.
 */

export function normalizeSearchText(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemWord(word) {
  return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;
}

export function tokenizeSearchQuery(query) {
  const clean = normalizeSearchText(query);
  if (!clean) return [];
  return clean
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stemWord);
}

function wordsIn(value) {
  return normalizeSearchText(value)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stemWord);
}

/**
 * Scores how strongly `product` matches every search token (`0` = no match).
 * Matches across name, category, subcategory, metal, gemstone, collections, occasions,
 * description, and tags.
 */
export function scoreSearchMatch(product, rawQuery) {
  const normalizedQuery = normalizeSearchText(rawQuery);
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return 1;

  const fields = {
    name: normalizeSearchText(product.name),
    category: normalizeSearchText(`${product.category} ${product.subcategory ?? ''}`),
    material: normalizeSearchText(
      `${product.material ?? ''} ${product.metalLabel ?? ''} ${product.gemstoneLabel ?? ''}`,
    ),
    collections: normalizeSearchText(
      `${(product.collections ?? []).join(' ')} ${(product.occasions ?? []).join(' ')}`,
    ),
    tags: normalizeSearchText((product.tags ?? []).join(' ')),
    description: normalizeSearchText(product.description ?? ''),
  };

  const fullHaystackWords = wordsIn(Object.values(fields).join(' '));
  const everyTokenMatches = tokens.every((token) =>
    fullHaystackWords.some((word) => word.startsWith(token)),
  );
  if (!everyTokenMatches) return 0;

  let score = 10;
  if (fields.name.includes(normalizedQuery)) score += 100;

  const nameWords = wordsIn(fields.name);
  const catWords = wordsIn(fields.category);
  const matWords = wordsIn(fields.material);
  const tagWords = wordsIn(fields.tags);

  for (const token of tokens) {
    if (nameWords.some((w) => w === token)) score += 30;
    else if (nameWords.some((w) => w.startsWith(token))) score += 20;

    if (catWords.some((w) => w.startsWith(token))) score += 14;
    if (matWords.some((w) => w.startsWith(token))) score += 10;
    if (tagWords.some((w) => w.startsWith(token))) score += 8;
  }

  return score;
}

/** Filters `products` by search query, returning matches ordered deterministically by relevance. */
export function searchProducts(products, rawQuery) {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return [...products];

  return products
    .map((product) => ({ product, score: scoreSearchMatch(product, rawQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        (a.product.featuredRank ?? 999) - (b.product.featuredRank ?? 999) ||
        a.product.id.localeCompare(b.product.id)
      );
    })
    .map((entry) => entry.product);
}
