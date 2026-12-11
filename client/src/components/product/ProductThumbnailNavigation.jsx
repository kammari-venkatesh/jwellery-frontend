import { useRef } from 'react';

import { ROLE_LABELS } from './productCopy.js';
import styles from './product.module.css';

/**
 * Thumbnail rail. One tab stop (roving tabindex); arrow keys move between thumbnails and select
 * them; the selected thumbnail carries aria-current. Decorative images: each button has a name.
 */
export default function ProductThumbnailNavigation({ images, activeIndex, onSelect, failed }) {
  const listRef = useRef(null);
  if (images.length < 2) return null;

  const focusAt = (index) => {
    const buttons = listRef.current?.querySelectorAll('button');
    buttons?.[index]?.focus();
  };

  const onKeyDown = (event) => {
    const keys = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    let next = null;
    if (event.key in keys) next = activeIndex + keys[event.key];
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = images.length - 1;
    if (next === null) return;
    event.preventDefault();
    const clamped = Math.max(0, Math.min(images.length - 1, next));
    onSelect(clamped);
    focusAt(clamped);
  };

  return (
    <ul
      ref={listRef}
      className={styles.thumbs}
      aria-label="Product images"
      data-testid="gallery-thumbnails"
    >
      {images.map((image, index) => (
        <li key={image.src} className={styles.thumbItem}>
          <button
            type="button"
            className={styles.thumb}
            aria-label={`Show image ${index + 1} of ${images.length}: ${ROLE_LABELS[image.role] ?? 'image'}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            tabIndex={index === activeIndex ? 0 : -1}
            onClick={() => onSelect(index)}
            onKeyDown={onKeyDown}
          >
            {failed.has(index) ? (
              <span className={styles.thumbFallback} aria-hidden="true" />
            ) : (
              <img src={image.src} alt="" loading="lazy" decoding="async" width="72" height="90" />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
