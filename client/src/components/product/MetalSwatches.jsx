import { forwardRef } from 'react';

import styles from './product.module.css';

/**
 * Metal swatches as a native radio group (arrow keys move and select, one tab stop).
 * Selection is shown by an outline ring and the visible "Metal: …" label, never by colour alone.
 * A metal with no available variant for the current choices stays selectable (so a size can be
 * changed afterwards) but is struck through and named "unavailable"; nonexistent ones are disabled.
 */
const MetalSwatches = forwardRef(function MetalSwatches(
  { option, value, onChange, getValueState, name },
  ref,
) {
  const selected = option.values.find((entry) => entry.value === value);
  return (
    <fieldset ref={ref} className={styles.optionGroup} data-testid="metal-options">
      <legend className={styles.optionLegend}>
        <span>{option.label}</span>
        <span className={styles.optionSelected} data-testid="metal-selected">
          {selected ? selected.label : 'Select'}
        </span>
      </legend>
      <div className={styles.swatchList}>
        {option.values.map((entry) => {
          const state = getValueState(entry.value);
          const unavailable = !state.available;
          return (
            <label
              key={entry.value}
              className={styles.swatchOption}
              data-unavailable={unavailable}
              data-disabled={!state.exists}
            >
              <input
                type="radio"
                className={styles.optionInput}
                name={name}
                value={entry.value}
                checked={value === entry.value}
                disabled={!state.exists}
                aria-label={unavailable ? `${entry.label} (unavailable)` : entry.label}
                onChange={() => onChange(entry.value)}
              />
              <span className={styles.swatch} aria-hidden="true">
                <span className={styles.swatchTone} style={{ '--swatch': entry.swatch }} />
              </span>
              <span className={styles.swatchLabel} aria-hidden="true">
                {entry.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
});

export default MetalSwatches;
