import styles from '../brandStory.module.css';

/**
 * Inset editorial portrait figure for Brand Story & Craftsmanship.
 */
export default function CraftsmanshipEditorial({ media }) {
  return (
    <div className={styles.mediaWrap}>
      <figure className={styles.media}>
        <div className={styles.mediaMask}>
          <img
            className={styles.image}
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            loading="lazy"
            decoding="async"
          />
        </div>
      </figure>
    </div>
  );
}
