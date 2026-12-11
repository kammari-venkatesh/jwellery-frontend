import { Accordion } from '../../overlays';
import FilterGroup from '../FilterGroup/FilterGroup.jsx';
import PriceRangeFilter from '../PriceRangeFilter/PriceRangeFilter.jsx';

import styles from '../catalogue.module.css';

/**
 * Collapsible desktop filter sidebar (`252px`) rendering non-empty facet accordions + price controls.
 */
export default function FilterSidebar({
  open,
  facetGroups,
  busy = false,
  minPrice,
  maxPrice,
  onToggleOption,
  onApplyPrice,
}) {
  return (
    <aside
      id="desktop-filter-sidebar"
      className={styles.sidebarColumn}
      aria-label="Filter jewellery"
      hidden={!open}
      aria-busy={busy || undefined}
      data-testid="filter-sidebar"
    >
      <div className={styles.sidebarPanel}>
        <Accordion className={styles.filterStack}>
          {facetGroups.map((group, idx) => (
            <FilterGroup
              key={group.id}
              group={group}
              onToggleOption={onToggleOption}
              defaultOpen={idx < 3}
            />
          ))}
          <PriceRangeFilter
            minPrice={minPrice}
            maxPrice={maxPrice}
            onApplyPrice={onApplyPrice}
            defaultOpen
          />
        </Accordion>
      </div>
    </aside>
  );
}
