import { useCallback, useState } from 'react';

import { ProductQuickView } from '../../components/commerce';
import {
  Bestsellers,
  BrandExperience,
  BrandStory,
  CinematicHero,
  FeaturedCollections,
  GiftingEditorial,
  LifestyleGallery,
  NewsletterSection,
  NewArrivals,
  ShopByCategory,
  ShopByOccasion,
} from '../../components/homepage';
import { OpeningExperience } from '../../components/intro';
import { pageTitle } from '../../config/brand.js';

/**
 * Homepage composition order:
 *   1. Locked Cinematic Hero (Phase 03)
 *   2. Shop by Category (Phase 04)
 *   3. New Arrivals curated carousel (Phase 05)
 *   4. Bestsellers asymmetric campaign split (Phase 05)
 *   5. Featured Collections asymmetric edits (Phase 06)
 *   6. Shop by Occasion lifestyle strip (Phase 06)
 *   7. The Art of Gifting editorial band (Phase 06)
 *   8. Brand Story & Craftsmanship inset editorial (Phase 07)
 *   9. Customer Trust & Brand Experience architectural strip (Phase 07)
 *  10. Lifestyle & Social Gallery lookbook strip (Phase 07)
 *  11. Private Invitations / Newsletter editorial signup (Phase 08)
 * Shares local wishlist and Quick View state across product showcase sections.
 * The first homepage load of a session opens with the full-screen OpeningExperience overlay; the
 * hero waits beneath it and takes over at the handover.
 */
export default function HomePage() {
  const [wishlistedIds, setWishlistedIds] = useState(() => new Set());
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const isWishlisted = useCallback((id) => wishlistedIds.has(id), [wishlistedIds]);
  const handleWishlistToggle = useCallback((id, next) => {
    setWishlistedIds((prev) => {
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }, []);

  return (
    <OpeningExperience>
      <title>{pageTitle()}</title>
      <CinematicHero />
      <ShopByCategory />
      <NewArrivals
        isWishlisted={isWishlisted}
        onWishlistToggle={handleWishlistToggle}
        onQuickView={setQuickViewProduct}
      />
      <Bestsellers
        isWishlisted={isWishlisted}
        onWishlistToggle={handleWishlistToggle}
        onQuickView={setQuickViewProduct}
      />
      <FeaturedCollections />
      <ShopByOccasion />
      <GiftingEditorial />
      <BrandStory />
      <BrandExperience />
      <LifestyleGallery />
      <NewsletterSection />
      <ProductQuickView
        product={quickViewProduct}
        showCompareAt={false}
        onClose={() => setQuickViewProduct(null)}
      />
    </OpeningExperience>
  );
}
