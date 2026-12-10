import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../../../ui/Icon.jsx';

import styles from '../categories.module.css';

/**
 * Borderless luxury editorial category card.
 * Coordinates its portrait mask reveal and caption entrance from the parent section's stagger.
 */
export default function CategoryEditorialCard({ category, index = 0 }) {
  return (
    <li className={styles.item} style={{ '--cat-index': index }}>
      <Link to={category.to} className={styles.card}>
        <span className={styles.media}>
          <span className={styles.mediaMask}>
            <img
              className={styles.image}
              src={category.image}
              alt={category.alt}
              width={category.width}
              height={category.height}
              loading="lazy"
              decoding="async"
            />
          </span>
        </span>
        <span className={styles.caption}>
          <span className={styles.captionInner}>
            <span className={styles.title}>{category.name}</span>
            <Icon icon={ArrowRight} size={17} strokeWidth={1.35} className={styles.arrow} />
          </span>
        </span>
      </Link>
    </li>
  );
}
