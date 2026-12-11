import Button from '../ui/Button.jsx';

import styles from './bag.module.css';

/** Minimal recovery state with real catalogue destinations only. */
export default function EmptyBag({ onNavigate, headingLevel: H = 'h2' }) {
  return (
    <div className={styles.empty} data-testid="empty-bag">
      <p className={styles.eyebrow}>Your shopping bag</p>
      <H className={styles.emptyTitle}>Your Bag Awaits.</H>
      <p className={styles.emptyCopy}>Pieces you add will appear here, ready when you are.</p>
      <div className={styles.emptyActions}>
        <Button to="/new-arrivals" onClick={onNavigate}>
          Explore New Arrivals
        </Button>
        <Button variant="secondary" to="/shop" onClick={onNavigate}>
          Shop All Jewellery
        </Button>
      </div>
    </div>
  );
}
