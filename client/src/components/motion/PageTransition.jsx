import styles from './motion.module.css';

/**
 * Lightweight enter-only page transition: re-keying on `transitionKey` (e.g. the route
 * pathname) replays a short fade-rise. There is no exit animation, so navigation is never
 * delayed. Not applied globally to the storefront in Phase 01.
 */
export default function PageTransition({ transitionKey, className = '', children }) {
  return (
    <div key={transitionKey} className={`${styles.page} ${className}`}>
      {children}
    </div>
  );
}
