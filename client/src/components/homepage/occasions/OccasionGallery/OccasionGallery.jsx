import OccasionCard from '../OccasionCard/OccasionCard.jsx';
import styles from '../occasions.module.css';

/**
 * Three-column portrait showcase on desktop & tablet; smooth snap-scroll gallery on mobile (~1.3–1.6 visible).
 */
export default function OccasionGallery({ occasions, label = 'Shop by occasion' }) {
  return (
    <ul className={styles.gallery} aria-label={label} data-testid="occasion-gallery">
      {occasions.map((occasion, index) => (
        <OccasionCard key={occasion.id} occasion={occasion} index={index} />
      ))}
    </ul>
  );
}
