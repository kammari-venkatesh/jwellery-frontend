import { ArrowRight } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';

import { homepageBrandStoryConfig } from '../../../../config/homepageBrandStory.js';
import { Container } from '../../../layout';
import { useInView, useReducedMotion } from '../../../motion';
import ProductSectionHeading from '../../products/ProductSectionHeading/ProductSectionHeading.jsx';
import CraftsmanshipEditorial from '../CraftsmanshipEditorial/CraftsmanshipEditorial.jsx';

import styles from '../brandStory.module.css';

/**
 * Homepage Phase 07 "Brand Story & Craftsmanship" inset editorial section below The Art of Gifting.
 */
export default function BrandStory({ config = homepageBrandStoryConfig }) {
  const headingId = useId();
  const reduced = useReducedMotion();
  const [sectionRef, inView] = useInView({
    once: true,
    threshold: 0.14,
    rootMargin: '0px 0px -6% 0px',
    disabled: reduced,
  });

  const { id, eyebrow, heading, supporting, action, media } = config;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={styles.section}
      aria-labelledby={headingId}
      data-testid="brand-story"
      data-revealed={inView}
    >
      <Container size="wide">
        <div className={styles.layout}>
          <CraftsmanshipEditorial media={media} />

          <div className={styles.content}>
            <ProductSectionHeading
              headingId={headingId}
              eyebrow={eyebrow}
              heading={heading}
              supporting={supporting}
              variant="stacked"
            />

            {action && (
              <div className={styles.actionRow}>
                <Link to={action.to} className={styles.storyLink}>
                  <span className={styles.storyLinkLabel}>{action.label}</span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={styles.storyLinkArrow}
                  />
                </Link>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
