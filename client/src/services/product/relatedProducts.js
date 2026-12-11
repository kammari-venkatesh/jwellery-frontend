/**
 * Deterministic "Complete the Look" selection. Transparent rules only (no personalisation):
 * shared collection, complementary category, same metal, shared tags. Ties break on the
 * catalogue's featured rank, then id, so the result never changes between renders.
 */
const COMPLEMENTARY = Object.freeze({
  rings: ['earrings', 'bracelets'],
  earrings: ['necklaces', 'rings'],
  necklaces: ['earrings', 'bracelets'],
  bracelets: ['rings', 'necklaces'],
});

const WEIGHTS = Object.freeze({ collection: 4, complementary: 3, metal: 2, tag: 1 });

export function scoreRelated(current, candidate) {
  const sharedCollections = candidate.collections.filter((c) => current.collections.includes(c));
  const sharedTags = candidate.tags.filter((t) => current.tags.includes(t));
  const complementary = (COMPLEMENTARY[current.categorySlug] ?? []).includes(
    candidate.categorySlug,
  );
  return (
    sharedCollections.length * WEIGHTS.collection +
    (complementary ? WEIGHTS.complementary : 0) +
    (candidate.metal === current.metal ? WEIGHTS.metal : 0) +
    sharedTags.length * WEIGHTS.tag
  );
}

/**
 * Up to `limit` related pieces: excludes the current piece, unavailable pieces and duplicates;
 * requires a positive score so unrelated pieces never pad the list.
 */
export function selectRelatedProducts(current, products, limit = 4) {
  if (!current) return [];
  const seen = new Set([current.id]);
  return products
    .filter((candidate) => {
      if (seen.has(candidate.id) || candidate.available === false) return false;
      seen.add(candidate.id);
      return true;
    })
    .map((candidate) => ({ candidate, score: scoreRelated(current, candidate) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.candidate.featuredRank - b.candidate.featuredRank ||
        a.candidate.id.localeCompare(b.candidate.id),
    )
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
