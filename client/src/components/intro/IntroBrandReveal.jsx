import styles from './OpeningExperience.module.css';

/**
 * The reference heading, as the configured brand wordmark: one span per character, each rising
 * through the clipped line, then the small descriptor rising through its own mask as the last
 * item of the same stagger (so the timeline keeps its length). The dialog's label carries the
 * full name for assistive technology.
 * The black wordmark sits directly on the final photograph's light negative space: no glow.
 */
export default function IntroBrandReveal({ text, descriptor, tone, charRefs }) {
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
      {descriptor && (
        <div className={styles.descriptor} data-tone={tone} data-testid="opening-descriptor">
          <span ref={setRef([...text].length)} className={styles.char}>
            {descriptor}
          </span>
        </div>
      )}
    </div>
  );
}
