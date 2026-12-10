import Button from '../../ui/Button.jsx';

import styles from '../catalogue.module.css';

/** Reusable editorial empty and catalogue-error recovery block. */
export default function CatalogueEmptyState({
  title = 'No pieces found.',
  description = 'Try adjusting your filters or exploring another collection.',
  hasActiveFilters = false,
  onClearFilters,
  onRetry,
  isError = false,
}) {
  return (
    <div className={styles.emptyState} data-testid="catalogue-empty-state">
      <h2 className={styles.emptyHeading}>{title}</h2>
      <p className={styles.emptyCopy}>{description}</p>
      <div className={styles.emptyActions}>
        {isError && onRetry && (
          <Button variant="primary" size="md" onClick={onRetry}>
            Try again
          </Button>
        )}
        {hasActiveFilters && onClearFilters && (
          <Button variant="primary" size="md" onClick={onClearFilters}>
            Clear Filters
          </Button>
        )}
        <Button
          variant={hasActiveFilters || isError ? 'secondary' : 'primary'}
          size="md"
          to="/shop"
        >
          Explore All Jewellery
        </Button>
      </div>
    </div>
  );
}
