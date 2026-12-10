import { useId } from 'react';

import { shopByOccasionConfig } from '../../../../config/homepageOccasions.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import OccasionGallery from '../OccasionGallery/OccasionGallery.jsx';

import styles from '../occasions.module.css';

/**
 * Homepage Phase 06 "Shop by Occasion" lifestyle editorial strip below Featured Collections.
 */
export default function ShopByOccasion({ config = shopByOccasionConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, occasions } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="shop-by-occasion"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.inner}>
          <ProductSectionHeading
            headingId={headingId}
            eyebrow={eyebrow}
            heading={heading}
            variant="stacked"
          />

          <OccasionGallery occasions={occasions} label={heading} />
        </div>
      </Container>
    </section>
  );
}
