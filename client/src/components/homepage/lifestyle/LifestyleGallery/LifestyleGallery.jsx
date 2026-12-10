import { useId } from 'react';

import { homepageLifestyleConfig } from '../../../../config/homepageLifestyle.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import LifestyleEditorialCard from '../LifestyleEditorialCard/LifestyleEditorialCard.jsx';

import styles from '../lifestyle.module.css';

/**
 * Homepage Phase 07 "Lifestyle & Social Gallery" lookbook section below Brand Experience.
 */
export default function LifestyleGallery({ config = homepageLifestyleConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, action, items } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="lifestyle-gallery"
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

          <div
            className={styles.galleryRegion}
            role="region"
            aria-label={`${heading} lookbook`}
            tabIndex={0}
          >
            <ul className={styles.grid}>
              {items.map((item, index) => (
                <LifestyleEditorialCard key={item.id} item={item} index={index} />
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
