import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';

import AnimatedPresence from '../../motion/AnimatedPresence.jsx';
import Icon from '../../ui/Icon.jsx';
import IconButton from '../../ui/IconButton.jsx';
import { TONE_ICONS } from '../States/States.jsx';

import { ToastContext } from './toastContext.js';
import styles from './Toast.module.css';

const DEFAULT_DURATION = 6000;

function ToastItem({ toast, onDismiss }) {
  const [show, setShow] = useState(true);
  const timer = useRef(0);
  const remove = useCallback(() => setShow(false), []);

  // Auto-dismiss pauses while hovered or focused (WCAG 2.2.1 timing adjustable).
  const start = useCallback(() => {
    if (toast.duration > 0) timer.current = setTimeout(remove, toast.duration);
  }, [toast.duration, remove]);
  const pause = () => clearTimeout(timer.current);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  useEffect(() => {
    if (show) return undefined;
    // AnimatedPresence keeps the node for its exit transition; drop the record afterwards.
    const id = setTimeout(() => onDismiss(toast.id), 600);
    return () => clearTimeout(id);
  }, [show, onDismiss, toast.id]);

  return (
    <AnimatedPresence
      show={show}
      className={styles.toast}
      variant="rise"
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
    >
      <span className={styles.icon}>
        <Icon icon={TONE_ICONS[toast.tone]} size={18} />
      </span>
      <p className={styles.message}>{toast.message}</p>
      <IconButton
        icon={X}
        label="Dismiss notification"
        size="sm"
        className={styles.close}
        onClick={remove}
      />
    </AnimatedPresence>
  );
}

/**
 * Toast notifications. Two always-present live regions (polite for info/success, assertive for
 * errors) exist from first render, so screen readers reliably announce inserted messages.
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((message, { tone = 'info', duration = DEFAULT_DURATION } = {}) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { id, message, tone, duration }]);
    return id;
  }, []);
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  const polite = toasts.filter((t) => t.tone !== 'error');
  const assertive = toasts.filter((t) => t.tone === 'error');

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Plain container: the two live regions inside carry the semantics. */}
      <div className={styles.region}>
        <div role="status" aria-live="polite" aria-atomic="false">
          {polite.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>
        <div role="alert" aria-live="assertive" aria-atomic="false">
          {assertive.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
