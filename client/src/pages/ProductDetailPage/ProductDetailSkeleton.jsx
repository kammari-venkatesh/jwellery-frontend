import { Skeleton } from '../../components/feedback/States/States.jsx';
import { Container } from '../../components/layout';

import styles from './ProductDetailSkeleton.module.css';

/**
 * Sized placeholder shown while the lazy product page chunk loads on a direct visit. It mirrors
 * the page's breadcrumb row, 4:5 photograph frame and information column so nothing shifts when
 * the real page replaces it. Main bundle: keep it tiny.
 */
export default function ProductDetailSkeleton() {
  return (
    <Container size="wide" className={styles.root}>
      <div role="status" aria-live="polite" className="visually-hidden">
        Loading product
      </div>
      <div className={styles.crumbs} aria-hidden="true">
        <Skeleton shape="text" width="14rem" />
      </div>
      <div className={styles.layout} aria-hidden="true" data-testid="product-detail-skeleton">
        <div className={styles.media}>
          <Skeleton ratio="4 / 5" width="100%" />
        </div>
        <div className={styles.info}>
          <Skeleton shape="text" width="40%" />
          <Skeleton shape="text" width="80%" height="2.5rem" />
          <Skeleton shape="text" width="55%" />
          <Skeleton shape="text" width="30%" height="1.75rem" />
          <Skeleton width="100%" height="3.5rem" />
        </div>
      </div>
    </Container>
  );
}
