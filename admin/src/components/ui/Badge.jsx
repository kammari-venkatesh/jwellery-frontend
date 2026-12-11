import styles from './Badge.module.css';

/**
 * Status badge pairing semantic tint + text label so status never relies on colour alone.
 * @param {{ tone?: 'neutral'|'success'|'warning'|'error'|'info', children: import('react').ReactNode }} props
 */
export default function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`${styles.badge} ${styles[tone] || styles.neutral} ${className}`}>
      {children}
    </span>
  );
}
