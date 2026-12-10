import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import Icon from '../../../ui/Icon.jsx';

import styles from '../occasions.module.css';

/**
 * Editorial lifestyle occasion card linking to dedicated occasion routes.
 */
export default function OccasionCard({ occasion, index = 0 }) {
  return (
    <li className={styles.item} style={{ '--occasion-index': index }}>
      <Link to={occasion.to} className={styles.card}>
        <div className={styles.media}>
          <div className={styles.mediaMask}>
            <img
              className={styles.image}
              src={occasion.image}
              alt={occasion.alt}
              width={occasion.width}
              height={occasion.height}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <span className={styles.caption}>
          <span className={styles.captionInner}>
            <span className={styles.title}>{occasion.name}</span>
            <Icon icon={ArrowRight} size={17} strokeWidth={1.35} className={styles.arrow} />
          </span>
        </span>
      </Link>
    </li>
  );
}
