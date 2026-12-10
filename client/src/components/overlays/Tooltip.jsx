import { cloneElement, useEffect, useId, useRef, useState } from 'react';

import styles from './overlays.module.css';

/**
 * Supplementary description on hover AND keyboard focus (never essential information, never
 * interactive content). Escape hides it without moving focus (WCAG 1.4.13). The tooltip
 * stays open while the pointer is over the trigger and a short grace period after leaving.
 */
export default function Tooltip({ content, side = 'top', children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const hideTimer = useRef(0);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  const show = () => {
    clearTimeout(hideTimer.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    // Focus events bubble in React, so the wrapper sees the trigger's focus and blur.
    <span
      className={styles.anchor}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={() => setOpen(false)}
    >
      {cloneElement(children, { 'aria-describedby': id })}
      <span
        id={id}
        role="tooltip"
        className={`${styles.floating} ${styles.tooltip}`}
        data-side={side}
        data-visible={open}
        hidden={!open}
      >
        {content}
      </span>
    </span>
  );
}
