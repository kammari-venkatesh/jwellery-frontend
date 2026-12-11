import { SlidersHorizontal } from 'lucide-react';

import { Container } from '../../layout';
import SortSelector from '../SortSelector/SortSelector.jsx';

import styles from '../catalogue.module.css';

/**
 * Sticky listing toolbar beneath the fixed site header (`--sticky-offset`), exposing
 * filter sidebar/drawer toggle, active filter count badge, result count, and SortSelector.
 */
export default function ListingToolbar({
  isDesktop,
  filtersOpen,
  onToggleFilters,
  activeFilterCount,
  visibleCount,
  totalCount,
  sort,
  onSortChange,
}) {
  // `totalCount` is null while the catalogue is loading or unavailable: no count is claimed.
  const countText =
    totalCount === null
      ? '\u00a0'
      : totalCount === 0
        ? '0 pieces'
        : visibleCount < totalCount
          ? `Showing ${visibleCount} of ${totalCount} pieces`
          : `${totalCount} ${totalCount === 1 ? 'piece' : 'pieces'}`;

  return (
    <div className={styles.toolbarSticky} data-testid="listing-toolbar">
      <Container size="wide">
        <div className={styles.toolbar}>
          <div className={styles.toolbarStart}>
            <button
              type="button"
              className={styles.filterToggle}
              onClick={onToggleFilters}
              aria-expanded={filtersOpen}
              aria-controls={
                isDesktop
                  ? 'desktop-filter-sidebar'
                  : filtersOpen
                    ? 'mobile-filter-drawer'
                    : undefined
              }
              data-testid="filter-toggle-button"
            >
              <SlidersHorizontal size={16} strokeWidth={1.4} aria-hidden="true" />
              <span>
                {isDesktop ? (filtersOpen ? 'Hide filters' : 'Filters') : 'Filter & Refine'}
              </span>
              {activeFilterCount > 0 && (
                <span className={styles.filterCountBadge} data-testid="active-filter-badge">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <p className={styles.resultCount} data-testid="listing-result-count">
              {countText}
            </p>
          </div>

          <div className={styles.toolbarEnd}>
            <SortSelector value={sort} onChange={onSortChange} />
          </div>
        </div>
      </Container>
    </div>
  );
}
