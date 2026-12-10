import styles from './InlineLoader.module.css';

/**
 * Hairline progress arc. `label` is announced (visually hidden unless `showLabel`).
 * Under reduced motion the arc is static and the text label carries the meaning.
 */
export default function InlineLoader({ label = 'Loading', showLabel = false, className = '' }) {
  return (
    <span className={`${styles.loader} ${className}`} role="status">
      <svg
        className={styles.arc}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle className={styles.track} cx="12" cy="12" r="9.5" strokeWidth="1.5" />
        <path className={styles.head} d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" strokeWidth="1.5" />
      </svg>
      <span className={showLabel ? undefined : 'visually-hidden'}>{label}</span>
    </span>
  );
}
