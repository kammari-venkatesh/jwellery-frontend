import CategoryEditorialCard from '../CategoryEditorialCard/CategoryEditorialCard.jsx';
import styles from '../categories.module.css';

/**
 * Responsive category showcase: 4-column editorial grid on desktop/wide tablets,
 * 2-column grid on portrait tablets, and smooth snap-scroll swipe gallery on mobile.
 */
export default function CategoryGallery({ categories, label = 'Shop by category' }) {
  return (
    <ul className={styles.gallery} aria-label={label} data-testid="category-gallery">
      {categories.map((category, index) => (
        <CategoryEditorialCard key={category.id} category={category} index={index} />
      ))}
    </ul>
  );
}
