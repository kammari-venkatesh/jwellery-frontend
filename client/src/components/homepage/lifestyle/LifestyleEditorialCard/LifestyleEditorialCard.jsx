import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';

import styles from '../lifestyle.module.css';

/**
 * Single borderless 3:4 portrait lookbook tile for Lifestyle & Social Gallery.
 */
export default function LifestyleEditorialCard({ item, index }) {
  return (
    <li className={styles.item} style={{ '--lifestyle-index': index }}>
      <Link
        to={item.to}
        className={styles.card}
        aria-label={`${item.caption} — Explore ${item.categoryLabel}`}
      >
        <div className={styles.media}>
          <div className={styles.mediaMask}>
            <img
              className={styles.image}
              src={item.image}
              alt={item.alt}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <span className={styles.captionRow}>
          <span className={styles.caption}>{item.caption}</span>
          <ArrowUpRight size={15} strokeWidth={1.45} aria-hidden="true" className={styles.arrow} />
        </span>
      </Link>
    </li>
  );
}
