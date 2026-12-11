import { useId } from 'react';

import { LIVE_SORT_OPTIONS, SORT_OPTIONS } from '../../../services/catalogue/filterMeta.js';
import { isLiveCatalogue } from '../../../services/catalogue/source.js';
import { Select } from '../../forms';

import styles from '../catalogue.module.css';

/** Accessible native `<select>` sort selector styled with hairline design tokens. */
export default function SortSelector({ value, onChange }) {
  const selectId = useId();

  return (
    <div className={styles.sortWrap}>
      <label htmlFor={selectId} className={styles.sortLabel}>
        Sort by
      </label>
      <div className={styles.sortSelectControl}>
        <Select
          id={selectId}
          value={value}
          options={isLiveCatalogue ? LIVE_SORT_OPTIONS : SORT_OPTIONS}
          onChange={(event) => onChange?.(event.target.value)}
        />
      </div>
    </div>
  );
}
