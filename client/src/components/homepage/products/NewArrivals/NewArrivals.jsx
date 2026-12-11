import { useId } from 'react';

import { newArrivalsConfig } from '../../../../config/homepageProducts.js';
import { useHomepageShelf } from '../../../../hooks/useHomepageShelf.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductCarousel from '../ProductCarousel/ProductCarousel.jsx';
import ProductSectionHeading from '../ProductSectionHeading/ProductSectionHeading.jsx';

import styles from './NewArrivals.module.css';

/**
 * Homepage Phase 05 "New Arrivals" curated product gallery below Shop by Category.
 */
export default function NewArrivals({
  config = newArrivalsConfig,
  isWishlisted,
  onWishlistToggle,
  onQuickView,
}) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.12,
    rootMargin: '0px 0px -5% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, action } = config;
  const shelf = useHomepageShelf(config);
  const { products } = shelf;
  // Live catalogue: no new arrivals (or no answer) means no section, never invented pieces.
  if (shelf.status === 'empty' || shelf.status === 'error') return null;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="new-arrivals"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.inner}>
          <ProductSectionHeading
            headingId={headingId}
            eyebrow={eyebrow}
            heading={heading}
            supporting={supporting}
            action={action}
            variant="split"
          />

          <ProductCarousel
            products={products}
            label={heading}
            isWishlisted={isWishlisted}
            onWishlistToggle={onWishlistToggle}
            onQuickView={onQuickView}
          />
        </div>
      </Container>
    </section>
  );
}
