import { useId, useState } from 'react';

import { PRICE_PRESETS } from '../../../services/catalogue';
import { AccordionItem } from '../../overlays';
import Button from '../../ui/Button.jsx';

import styles from '../catalogue.module.css';

/** Price range filter combining quick presets and explicit INR min/max numeric inputs. */
export default function PriceRangeFilter({ minPrice, maxPrice, onApplyPrice, defaultOpen = true }) {
  const minId = useId();
  const maxId = useId();
  const [trackedBounds, setTrackedBounds] = useState({ minPrice, maxPrice });
  const [draftMin, setDraftMin] = useState(minPrice ?? '');
  const [draftMax, setDraftMax] = useState(maxPrice ?? '');

  if (trackedBounds.minPrice !== minPrice || trackedBounds.maxPrice !== maxPrice) {
    setTrackedBounds({ minPrice, maxPrice });
    setDraftMin(minPrice ?? '');
    setDraftMax(maxPrice ?? '');
  }

  const handleCustomApply = () => {
    const cleanMin = draftMin === '' ? null : Number.parseInt(String(draftMin), 10);
    const cleanMax = draftMax === '' ? null : Number.parseInt(String(draftMax), 10);
    const safeMin = Number.isFinite(cleanMin) && cleanMin >= 0 ? cleanMin : null;
    const safeMax = Number.isFinite(cleanMax) && cleanMax >= 0 ? cleanMax : null;
    if (safeMin !== null && safeMax !== null && safeMin > safeMax) {
      onApplyPrice?.(safeMax, safeMin);
    } else {
      onApplyPrice?.(safeMin, safeMax);
    }
  };

  return (
    <AccordionItem title="Price (INR)" defaultOpen={defaultOpen} headingLevel="h2">
      <div className={styles.priceBlock}>
        <div className={styles.pricePresets} role="group" aria-label="Price brackets">
          {PRICE_PRESETS.map((preset) => {
            const active = minPrice === preset.minInr && maxPrice === preset.maxInr;
            return (
              <button
                key={preset.id}
                type="button"
                className={styles.pricePresetBtn}
                aria-pressed={active}
                onClick={() =>
                  active ? onApplyPrice?.(null, null) : onApplyPrice?.(preset.minInr, preset.maxInr)
                }
              >
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.priceInputs}>
          <div className={styles.priceInputField}>
            <label htmlFor={minId} className={styles.priceInputLabel}>
              Min (₹)
            </label>
            <input
              id={minId}
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="0"
              className={styles.priceNumberInput}
              value={draftMin}
              onChange={(event) => setDraftMin(event.target.value)}
            />
          </div>
          <div className={styles.priceInputField}>
            <label htmlFor={maxId} className={styles.priceInputLabel}>
              Max (₹)
            </label>
            <input
              id={maxId}
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="500000"
              className={styles.priceNumberInput}
              value={draftMax}
              onChange={(event) => setDraftMax(event.target.value)}
            />
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className={styles.priceApplyBtn}
          onClick={handleCustomApply}
        >
          Apply price
        </Button>
      </div>
    </AccordionItem>
  );
}
