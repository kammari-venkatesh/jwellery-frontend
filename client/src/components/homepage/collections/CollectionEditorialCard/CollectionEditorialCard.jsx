import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../../../ui/Icon.jsx';

import styles from '../collections.module.css';

/**
 * Borderless asymmetric portrait editorial card for Featured Collections.
 */
export default function CollectionEditorialCard({ collection, index = 0 }) {
  return (
    <article
      className={styles.card}
      style={{ '--collection-index': index }}
      data-offset={index % 2 === 1 ? 'staggered' : 'base'}
      data-testid={`collection-card-${collection.id}`}
    >
      <Link to={collection.to} className={styles.cardLink}>
        <div className={styles.media}>
          <div className={styles.mediaMask}>
            <img
              className={styles.image}
              src={collection.image}
              alt={collection.alt}
              width={collection.width}
              height={collection.height}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div className={styles.body}>
          <span className={styles.titleMask}>
            <h3 className={styles.title}>{collection.name}</h3>
          </span>
          {collection.description && <p className={styles.description}>{collection.description}</p>}
          <span className={styles.action}>
            <span className={styles.actionLabel}>{collection.ctaLabel}</span>
            <Icon icon={ArrowRight} size={16} strokeWidth={1.35} className={styles.actionArrow} />
          </span>
        </div>
      </Link>
    </article>
  );
}
