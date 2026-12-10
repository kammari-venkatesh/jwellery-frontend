import { ProductCard, ProductCardSkeleton } from '../../commerce';

import styles from '../catalogue.module.css';

/**
 * Stable responsive grid wrapping the existing Phase 01/04 `ProductCard` without altering its UI.
 * Displays 4 columns on wide screens / collapsed sidebar, 3 on tablet / open sidebar, 2 on mobile.
 */
export default function ListingProductGrid({
  products,
  loading = false,
  skeletonCount = 8,
  isWishlisted,
  onWishlistToggle,
  onQuickView,
  label = 'Jewellery pieces',
}) {
  if (loading) {
    return (
      <ul className={styles.listingGrid} aria-label="Loading jewellery pieces" role="list">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <li key={`skeleton-${idx}`} className={styles.listingItem}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={styles.listingGrid} aria-label={label} role="list" data-testid="listing-grid">
      {products.map((product, index) => (
        <li key={product.id} className={styles.listingItem}>
          <ProductCard
            product={product}
            headingLevel="h2"
            priority={index < 4}
            wishlisted={isWishlisted?.(product.id)}
            onWishlistChange={(next) => onWishlistToggle?.(product.id, next)}
            onQuickView={onQuickView}
          />
        </li>
      ))}
    </ul>
  );
}
