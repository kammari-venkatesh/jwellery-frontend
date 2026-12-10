import { useId } from 'react';

import { bestsellersConfig } from '../../../../config/homepageProducts.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import EditorialProductFeature from '../EditorialProductFeature/EditorialProductFeature.jsx';

import styles from './Bestsellers.module.css';

/**
 * Homepage Phase 05 "Bestsellers" asymmetric split campaign section below New Arrivals.
 * Displays an illustrative curated showcase selection with shared wishlist & Quick View state.
 */
export default function Bestsellers({
  config = bestsellersConfig,
  isWishlisted,
  onWishlistToggle,
  onQuickView,
}) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, action, campaign, products } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="bestsellers"
      data-revealed={inView}
    >
      <Container size="wide">
        <EditorialProductFeature
          headingId={headingId}
          eyebrow={eyebrow}
          heading={heading}
          supporting={supporting}
          action={action}
          campaign={campaign}
          products={products}
          isWishlisted={isWishlisted}
          onWishlistToggle={onWishlistToggle}
          onQuickView={onQuickView}
        />
      </Container>
    </section>
  );
}
