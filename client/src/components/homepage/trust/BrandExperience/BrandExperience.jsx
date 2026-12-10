import { useId } from 'react';

import { homepageTrustConfig } from '../../../../config/homepageTrust.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import TrustInformationItem from '../TrustInformationItem/TrustInformationItem.jsx';

import styles from '../trust.module.css';

/**
 * Homepage Phase 07 "Customer Trust & Brand Experience" architectural information band below Brand Story.
 */
export default function BrandExperience({ config = homepageTrustConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, items } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="brand-experience"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.frame}>
          <ProductSectionHeading
            headingId={headingId}
            eyebrow={eyebrow}
            heading={heading}
            variant="stacked"
          />

          <ul className={styles.list}>
            {items.map((item, index) => (
              <TrustInformationItem key={item.id} item={item} index={index} />
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
