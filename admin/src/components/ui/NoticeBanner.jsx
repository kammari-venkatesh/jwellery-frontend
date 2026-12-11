import { X } from 'lucide-react';

import styles from './NoticeBanner.module.css';

/**
 * Accessible contextual banner for inline errors (`role="alert"`), warnings, and preview notices.
 */
export default function NoticeBanner({ tone = 'info', title, children, onDismiss }) {
  const role = tone === 'error' ? 'alert' : 'status';

  return (
    <div className={`${styles.banner} ${styles[tone] || styles.info}`} role={role}>
      <div className={styles.body}>
        {title ? <strong className={styles.title}>{title}</strong> : null}
        <div className={styles.message}>{children}</div>
      </div>
      {onDismiss ? (
        <button
          type="button"
          className={styles.dismiss}
          onClick={onDismiss}
          aria-label="Dismiss notice"
        >
          <X size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
