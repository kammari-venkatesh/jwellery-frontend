import Button from '../../ui/Button.jsx';

import styles from '../catalogue.module.css';

/**
 * Editorial "Load More" pagination displaying count progress and appending next page of pieces.
 */
export default function LoadMoreProducts({
  visibleCount,
  totalCount,
  hasMore,
  loading = false,
  error = false,
  onLoadMore,
}) {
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
      {error && (
        <p className={styles.loadMoreStatus} role="alert">
          More pieces could not be loaded. Please try again.
        </p>
      )}
      {hasMore && (
        <Button
          variant="secondary"
          size="md"
          onClick={onLoadMore}
          loading={loading}
          loadingLabel="Loading more pieces"
        >
          {error ? 'Try again' : 'Discover More'}
        </Button>
      )}
    </div>
  );
}
