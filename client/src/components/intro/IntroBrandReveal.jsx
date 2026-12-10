import styles from './OpeningExperience.module.css';

/**
 * The reference heading, as the configured brand wordmark: one span per character, each rising
 * through the clipped line. The dialog's label carries the name for assistive technology.
 * The black wordmark sits directly on the final photograph's light negative space: no glow.
 */
export default function IntroBrandReveal({ text, tone, charRefs }) {
  const setRef = (index) => (node) => {
    charRefs.current[index] = node;
  };
  return (
    <div className={styles.brand} aria-hidden="true">
      <div className={styles.wordmark} data-tone={tone} data-testid="opening-wordmark">
        {[...text].map((char, index) => (
          <span key={index} ref={setRef(index)} className={styles.char}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </div>
    </div>
  );
}
