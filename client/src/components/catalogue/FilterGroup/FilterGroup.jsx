import { AccordionItem } from '../../overlays';

import styles from '../catalogue.module.css';

/** Expandable filter checkbox group inside desktop sidebar or mobile filter drawer. */
export default function FilterGroup({ group, onToggleOption, defaultOpen = true }) {
  if (!group?.options?.length) return null;

  return (
    <AccordionItem title={group.label} defaultOpen={defaultOpen} headingLevel="h2">
      <div className={styles.filterList} role="group" aria-label={`${group.label} filters`}>
        {group.options.map((option) => (
          <label key={option.value} className={styles.filterRowLabel}>
            <span className={styles.filterRowLeft}>
              <input
                type="checkbox"
                className={styles.filterBox}
                checked={option.selected}
                onChange={() => onToggleOption?.(group.id, option.value)}
              />
              <span>{option.label}</span>
            </span>
            <span className={styles.filterOptionCount}>{option.count}</span>
          </label>
        ))}
      </div>
    </AccordionItem>
  );
}
