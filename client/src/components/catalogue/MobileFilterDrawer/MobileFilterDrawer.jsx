import { useState } from 'react';

import { useFilterPreview } from '../../../hooks/useCatalogueDiscovery.js';
import { EMPTY_FILTERS } from '../../../services/catalogue/catalogueFilters.js';
import { Accordion, Drawer } from '../../overlays';
import Button from '../../ui/Button.jsx';
import FilterGroup from '../FilterGroup/FilterGroup.jsx';
import PriceRangeFilter from '../PriceRangeFilter/PriceRangeFilter.jsx';

import styles from '../catalogue.module.css';

/**
 * Accessible mobile filter drawer built on the shared `Drawer` overlay (focus trap, Escape
 * dismissal, scroll lock). Holds draft filter state until user explicitly applies selections.
 */
export default function MobileFilterDrawer({
  open,
  onClose,
  committedFilters,
  context,
  query = '',
  onApply,
}) {
  const [wasOpen, setWasOpen] = useState(open);
  const [draftFilters, setDraftFilters] = useState(committedFilters);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraftFilters(committedFilters);
  }

  // Draft facets and the exact match count for the draft (live: debounced, cancellable).
  const preview = useFilterPreview({ context, query, filters: draftFilters, open });
  const draftFacets = preview.facetGroups;
  const matchCount = preview.count;
  let applyLabel;
  if (preview.status === 'error') applyLabel = 'Show pieces';
  else if (matchCount === null) applyLabel = 'Counting pieces…';
  else applyLabel = `Show ${matchCount} ${matchCount === 1 ? 'piece' : 'pieces'}`;

  const handleToggleOption = (groupKey, value) => {
    setDraftFilters((prev) => {
      const list = prev[groupKey] ?? [];
      const nextList = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      return { ...prev, [groupKey]: nextList };
    });
  };

  const handleApplyPrice = (minPrice, maxPrice) => {
    setDraftFilters((prev) => ({
      ...prev,
      minPrice: Number.isFinite(minPrice) ? minPrice : null,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : null,
    }));
  };

  const handleClearDraft = () => {
    setDraftFilters(EMPTY_FILTERS);
  };

  const handleConfirm = () => {
    onApply?.(draftFilters);
    onClose?.();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="start"
      title="Refine"
      width="min(92vw, 24rem)"
      testId="mobile-filter-drawer"
      footer={
        <div className={styles.drawerFooterActions}>
          <Button variant="secondary" size="md" onClick={handleClearDraft}>
            Clear all
          </Button>
          <Button variant="primary" size="md" fullWidth onClick={handleConfirm}>
            {applyLabel}
          </Button>
        </div>
      }
    >
      <div id="mobile-filter-drawer" className={styles.drawerBody}>
        <Accordion className={styles.filterStack}>
          {draftFacets.map((group, idx) => (
            <FilterGroup
              key={group.id}
              group={group}
              onToggleOption={handleToggleOption}
              defaultOpen={idx < 2}
            />
          ))}
          <PriceRangeFilter
            minPrice={draftFilters.minPrice}
            maxPrice={draftFilters.maxPrice}
            onApplyPrice={handleApplyPrice}
            defaultOpen
          />
        </Accordion>
      </div>
    </Drawer>
  );
}
