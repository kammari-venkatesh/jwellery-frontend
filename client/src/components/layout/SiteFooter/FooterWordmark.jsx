import { brand } from '../../../config/brand.js';
import { useInView, useReducedMotion } from '../../motion';

import styles from './SiteFooter.module.css';

/**
 * Oversized editorial Marcellus wordmark spanning the bottom of the footer.
 * Animates letter-by-letter through masked overflow on first viewport entry.
 */
export default function FooterWordmark({ word = brand.wordmark }) {
  const reduced = useReducedMotion();
  const [bandRef, inView] = useInView({
    once: true,
    threshold: 0.15,
    rootMargin: '0px 0px -2% 0px',
    disabled: reduced,
  });

  const letters = Array.from(word);

  return (
    <div
      ref={bandRef}
      className={styles.wordmarkBand}
      data-testid="footer-wordmark"
      data-revealed={inView}
      aria-hidden="true"
    >
      <div className={styles.wordmark}>
        {letters.map((char, index) => (
          <span key={`${index}-${char}`} className={styles.glyphMask}>
            <span className={styles.glyph} style={{ '--glyph-index': index }}>
              {char}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
