import { useId } from 'react';

import { featuredCollectionsConfig } from '../../../../config/homepageCollections.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import CollectionEditorialCard from '../CollectionEditorialCard/CollectionEditorialCard.jsx';

import styles from '../collections.module.css';

/**
 * Homepage Phase 06 "Featured Collections" asymmetric 52:48 editorial showcase below Bestsellers.
 */
export default function FeaturedCollections({ config = featuredCollectionsConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, collections } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="featured-collections"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.inner}>
          <ProductSectionHeading
            headingId={headingId}
            eyebrow={eyebrow}
            heading={heading}
            supporting={supporting}
            variant="stacked"
          />

          <div className={styles.grid}>
            {collections.map((collection, index) => (
              <CollectionEditorialCard key={collection.id} collection={collection} index={index} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
