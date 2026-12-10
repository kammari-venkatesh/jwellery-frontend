import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../../../ui/Icon.jsx';

import styles from './ProductSectionHeading.module.css';

/**
 * Shared editorial heading for Phase 05 homepage sections.
 * Uses clip-mask baseline reveals (opacity remains 1 so accessibility contrast never dips mid-scroll).
 */
export default function ProductSectionHeading({
  headingId,
  eyebrow,
  heading,
  supporting,
  action,
  variant = 'split',
}) {
  return (
    <div className={styles.header} data-variant={variant}>
      <div className={styles.copy}>
        {eyebrow && (
          <p className={styles.eyebrow}>
            <span className={styles.mask}>
              <span className={styles.eyebrowInner}>{eyebrow}</span>
            </span>
          </p>
        )}
        <h2 id={headingId} className={styles.heading}>
          <span className={styles.mask}>
            <span className={styles.headingInner}>{heading}</span>
          </span>
        </h2>
        {supporting && (
          <p className={styles.supporting}>
            <span className={styles.mask}>
              <span className={styles.supportingInner}>{supporting}</span>
            </span>
          </p>
        )}
      </div>

      {action && variant === 'split' && (
        <Link to={action.to} className={styles.action}>
          <span className={styles.actionLabel}>{action.label}</span>
          <Icon icon={ArrowRight} size={16} strokeWidth={1.35} className={styles.actionArrow} />
        </Link>
      )}
    </div>
  );
}
