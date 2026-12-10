import Button from '../../ui/Button.jsx';

import styles from '../catalogue.module.css';

/**
 * Editorial "Load More" pagination displaying count progress and appending next page of pieces.
 */
export default function LoadMoreProducts({ visibleCount, totalCount, hasMore, onLoadMore }) {
  if (totalCount === 0) return null;

  const progress = Math.min(1, visibleCount / totalCount);

  return (
    <div className={styles.loadMoreWrap} data-testid="load-more-pagination">
      <p className={styles.loadMoreStatus}>
        Showing {visibleCount} of {totalCount} pieces
      </p>
      <div className={styles.loadMoreTrack} aria-hidden="true">
        <div className={styles.loadMoreFill} style={{ transform: `scaleX(${progress})` }} />
      </div>
      {hasMore && (
        <Button variant="secondary" size="md" onClick={onLoadMore}>
          Discover More
        </Button>
      )}
    </div>
  );
}
