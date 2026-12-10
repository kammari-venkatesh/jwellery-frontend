import { useId, useState } from 'react';
import { Plus } from 'lucide-react';

import Icon from '../ui/Icon.jsx';

import styles from './overlays.module.css';

/**
 * Disclosure accordion (WAI-ARIA pattern): heading > button[aria-expanded][aria-controls]
 * controlling a region. Collapsed content is `inert`, so it is not focusable while hidden.
 */
export function AccordionItem({
  title,
  children,
  defaultOpen = false,
  open: openProp,
  onToggle,
  headingLevel: H = 'h3',
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = openProp ?? internalOpen;
  const id = useId();
  const buttonId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  const toggle = () => {
    setInternalOpen(!open);
    onToggle?.(!open);
  };

  return (
    <div className={styles.accordionItem}>
      <H className={styles.accordionHeading}>
        <button
          type="button"
          id={buttonId}
          className={styles.accordionTrigger}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {title}
          <Icon icon={Plus} size={18} className={styles.accordionIcon} />
        </button>
      </H>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={styles.accordionPanel}
        data-open={open}
        inert={!open}
      >
        <div className={styles.accordionPanelInner}>
          <div className={styles.accordionContent}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function Accordion({ children, className = '' }) {
  return <div className={`${styles.accordion} ${className}`}>{children}</div>;
}
