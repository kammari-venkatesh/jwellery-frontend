import { useState } from 'react';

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
import PageMeta from '../../components/seo/PageMeta.jsx';
import { findStaticSeo } from '../../seo/routeSeo.js';
import { organizationJsonLd, websiteJsonLd } from '../../seo/structuredData.js';
import { useWishlist } from '../../state/wishlistStore.js';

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
 * Shares persistent storefront wishlist state and Quick View across sections.
 * The first homepage load of a session opens with the full-screen OpeningExperience overlay; the
 * hero waits beneath it and takes over at the handover.
 */
const HOME_SEO = findStaticSeo('/');

export default function HomePage() {
  const { isWishlisted, setWishlisted } = useWishlist();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  return (
    <OpeningExperience>
      <PageMeta
        description={HOME_SEO.description}
        path="/"
        robots={HOME_SEO.robots}
        jsonLd={[organizationJsonLd(), websiteJsonLd()]}
      />
      <CinematicHero />
      <ShopByCategory />
      <NewArrivals
        isWishlisted={isWishlisted}
        onWishlistToggle={setWishlisted}
        onQuickView={setQuickViewProduct}
      />
      <Bestsellers
        isWishlisted={isWishlisted}
        onWishlistToggle={setWishlisted}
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
