import { forwardRef, useState } from 'react';
import { CircleAlert, Ruler } from 'lucide-react';

import Icon from '../ui/Icon.jsx';

import styles from './product.module.css';
import SizeGuide from './SizeGuide.jsx';

/**
 * Option chips as a native radio group: ring sizes (grid), lengths, bangle and hoop sizes, and
 * text-only finishes. Unavailable values for the current choices are disabled and named so.
 * Never preselected. `error` renders an inline message tied to the group.
 */
const ProductSizeSelector = forwardRef(function ProductSizeSelector(
  { option, value, onChange, getValueState, name, error, sizeSystem, productName },
  ref,
) {
  const [guideOpen, setGuideOpen] = useState(false);
  const selected = option.values.find((entry) => entry.value === value);
  const errorId = `${name}-error`;
  const isSize = option.kind === 'size';
  const layout = option.sizeSystem === 'ring-in' ? 'grid' : 'wide';

  return (
    <div className={styles.optionWrap}>
      <fieldset
        ref={ref}
        className={styles.optionGroup}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        data-testid={`${option.id}-options`}
      >
        <legend className={styles.optionLegend}>
          <span>{option.label}</span>
          <span className={styles.optionSelected} data-testid={`${option.id}-selected`}>
            {selected ? selected.label : 'Select'}
          </span>
        </legend>
        <div className={styles.chipList} data-layout={layout}>
          {option.values.map((entry) => {
            const state = getValueState(entry.value);
            const disabled = !state.exists || !state.available;
            return (
              <label key={entry.value} className={styles.chipOption}>
                <input
                  type="radio"
                  className={styles.optionInput}
                  name={name}
                  value={entry.value}
                  checked={value === entry.value}
                  disabled={disabled}
                  aria-label={disabled ? `${entry.label} (unavailable)` : entry.label}
                  onChange={() => onChange(entry.value)}
                />
                <span className={styles.chip} data-unavailable={disabled} aria-hidden="true">
                  {entry.label}
                </span>
              </label>
            );
          })}
        </div>
        {error && (
          <p id={errorId} className={styles.fieldError} role="alert">
            <Icon icon={CircleAlert} size={16} />
            {error}
          </p>
        )}
      </fieldset>
      {isSize && sizeSystem && (
        <button type="button" className={styles.guideTrigger} onClick={() => setGuideOpen(true)}>
          <Icon icon={Ruler} size={16} />
          Size guide
        </button>
      )}
      {isSize && sizeSystem && (
        <SizeGuide
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          sizeSystem={sizeSystem}
          productName={productName}
        />
      )}
    </div>
  );
});

export default ProductSizeSelector;
