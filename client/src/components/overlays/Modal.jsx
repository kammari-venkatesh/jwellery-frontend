import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useScrollLock } from '../../hooks/useScrollLock.js';
import { useReducedMotion } from '../motion/motionContext.js';
import { usePresence } from '../motion/usePresence.js';
import IconButton from '../ui/IconButton.jsx';

import { isTopLayer, pushLayer, removeLayer } from './layerStack.js';
import styles from './overlays.module.css';

/** Decorative dimming layer; clicking it dismisses when the overlay allows. */
export function Backdrop({ onClick }) {
  return (
    <div className={styles.backdrop} aria-hidden="true" onClick={onClick} data-testid="backdrop" />
  );
}

/**
 * Accessible modal layer shared by Modal, Dialog and Drawer.
 * - role=dialog (or alertdialog) + aria-modal + aria-labelledby/aria-describedby
 *   (`ariaLabel` names the dialog instead when the visible title is not a good name)
 * - placement: center · end · start · bottom · top (full-width sheet from the top edge) ·
 *   fullscreen (whole viewport, fade only; product image viewer)
 * - focus moves in (initialFocusRef or first focusable), is trapped, and is restored on close
 * - everything outside the layer is `inert`; body scroll is locked (reference-counted)
 * - Escape and backdrop click close it (each can be disabled), topmost layer only
 * - entrance/exit via CSS transitions; instant under reduced motion
 */
export function OverlayLayer({
  open,
  onClose,
  title,
  ariaLabel,
  description,
  children,
  footer,
  placement = 'center',
  role = 'dialog',
  width,
  closeOnBackdrop = true,
  closeOnEscape = true,
  hideClose = false,
  initialFocusRef,
  className = '',
  testId,
}) {
  const reducedMotion = useReducedMotion();
  const { mounted, visible, nodeRef } = usePresence(open, { reducedMotion });
  const panelRef = useRef(null);
  const portalRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const active = open && mounted;
  useScrollLock(mounted);

  // Declared BEFORE the focus trap: React runs cleanups in declaration order, so on close the
  // page stops being inert first and the trap can then return focus to the trigger (an inert
  // element cannot receive focus). The exit animation runs with the page already interactive.
  useEffect(() => {
    if (!active || !portalRef.current) return undefined;
    const layer = { node: portalRef.current };
    pushLayer(layer);
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && closeOnEscape && isTopLayer(layer)) {
        event.stopPropagation();
        onCloseRef.current?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      removeLayer(layer);
    };
  }, [active, closeOnEscape]);

  useFocusTrap(panelRef, active, { initialFocusRef });

  if (!mounted) return null;

  return createPortal(
    <div ref={portalRef} data-overlay-root="">
      <div
        ref={nodeRef}
        className={styles.layer}
        data-placement={placement}
        data-visible={visible}
        data-testid={testId}
      >
        <Backdrop onClick={closeOnBackdrop ? () => onCloseRef.current?.() : undefined} />
        <div
          ref={panelRef}
          className={`${styles.panel} ${className}`}
          role={role}
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={title && !ariaLabel ? titleId : undefined}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          style={width ? { '--panel-width': width } : undefined}
        >
          <div className={styles.header}>
            <div>
              {title && (
                <h2 id={titleId} className={styles.title}>
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            {!hideClose && (
              <IconButton
                icon={X}
                label="Close"
                className={styles.close}
                onClick={() => onCloseRef.current?.()}
              />
            )}
          </div>
          <div className={styles.body}>{children}</div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Centred modal for focused content (quick view, size guide, forms). */
export default function Modal(props) {
  return <OverlayLayer placement="center" {...props} />;
}
