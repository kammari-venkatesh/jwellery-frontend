import { X } from 'lucide-react';

import styles from '../catalogue.module.css';

/**
 * Compact strip above the product grid displaying independently removable filter chips + Clear all.
 */
export default function ActiveFilters({ tokens, onRemoveToken, onClearAll }) {
  if (!tokens?.length) return null;

  return (
    <div
      className={styles.activeFiltersBar}
      role="region"
      aria-label="Active filters"
      data-testid="active-filters"
    >
      {tokens.map((token) => (
        <button
          key={token.id}
          type="button"
          className={styles.filterChip}
          onClick={() => onRemoveToken?.(token)}
          aria-label={`Remove filter: ${token.label}`}
        >
          <span>{token.label}</span>
          <X size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ))}
      <button type="button" className={styles.clearAllBtn} onClick={onClearAll}>
        Clear all
      </button>
    </div>
  );
}
