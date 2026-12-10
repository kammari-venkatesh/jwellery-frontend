import { useId } from 'react';
import { ArrowRight } from 'lucide-react';

import { homepageGiftingConfig } from '../../../../config/homepageGifting.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import Button from '../../../ui/Button.jsx';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import GiftDiscoveryLinks from '../GiftDiscoveryLinks/GiftDiscoveryLinks.jsx';

import styles from '../gifting.module.css';

/**
 * Homepage Phase 06 "The Art of Gifting" full-width Soft Sand editorial campaign band.
 */
export default function GiftingEditorial({ config = homepageGiftingConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const {
    id,
    eyebrow,
    heading,
    supporting,
    primaryAction,
    secondaryLinks,
    campaign,
    budgetRanges,
  } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="art-of-gifting"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.layout}>
          <div className={styles.content}>
            <ProductSectionHeading
              headingId={headingId}
              eyebrow={eyebrow}
              heading={heading}
              supporting={supporting}
              variant="stacked"
            />

            {primaryAction && (
              <div className={styles.ctaWrap}>
                <Button to={primaryAction.to} variant="primary" size="lg" iconEnd={ArrowRight}>
                  {primaryAction.label}
                </Button>
              </div>
            )}

            <GiftDiscoveryLinks links={secondaryLinks} budgetRanges={budgetRanges} />
          </div>

          <figure className={styles.media}>
            <div className={styles.mediaMask}>
              <img
                className={styles.image}
                src={campaign.src}
                alt={campaign.alt}
                width={campaign.width}
                height={campaign.height}
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>
        </div>
      </Container>
    </section>
  );
}
