import { useId } from 'react';

import { homepageCategorySection } from '../../../../config/homepageCategories.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import CategoryGallery from '../CategoryGallery/CategoryGallery.jsx';

import styles from '../categories.module.css';

/**
 * Homepage Phase 04 "Shop by Category" editorial showcase rendered directly below the hero.
 */
export default function ShopByCategory({ config = homepageCategorySection }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.15,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, categories } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="shop-by-category"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.header}>
          {eyebrow && (
            <p className={styles.eyebrow} data-category-step="eyebrow">
              <span className={styles.textMask}>
                <span className={styles.eyebrowInner}>{eyebrow}</span>
              </span>
            </p>
          )}
          <div className={styles.headingRow}>
            <h2 id={headingId} className={styles.heading} data-category-step="heading">
              <span className={styles.headingMask}>
                <span className={styles.headingInner}>{heading}</span>
              </span>
            </h2>
            {supporting && (
              <p className={styles.supporting} data-category-step="supporting">
                <span className={styles.textMask}>
                  <span className={styles.supportingInner}>{supporting}</span>
                </span>
              </p>
            )}
          </div>
        </div>

        <CategoryGallery categories={categories} label={heading} />
      </Container>
    </section>
  );
}
