import { useEffect, useId, useRef, useState } from 'react';

import Button from '../ui/Button.jsx';

import styles from './overlays.module.css';

/**
 * Non-modal popover anchored to a disclosure button (aria-expanded/aria-controls).
 * Closes on Escape (returning focus to the trigger) and on outside click. Content may be
 * interactive; it follows the trigger in tab order rather than trapping focus.
 */
export default function Popover({
  trigger,
  triggerProps,
  title,
  children,
  side = 'bottom',
  align = 'start',
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <span ref={rootRef} className={styles.anchor}>
      <Button
        ref={triggerRef}
        variant="secondary"
        size="sm"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        {...triggerProps}
      >
        {trigger}
      </Button>
      <div
        id={id}
        role="group"
        aria-label={title}
        className={`${styles.floating} ${styles.popover}`}
        data-side={side}
        data-align={align}
        data-visible={open}
        hidden={!open}
      >
        {children}
      </div>
    </span>
  );
}
