import styles from './OpeningExperience.module.css';

const TENS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
// Reference: 0–9, then 0–9 twice more, then a final 0 (31 rows) for the units column.
const UNITS = [...Array.from({ length: 30 }, (_, i) => String(i % 10)), '0'];

function Column({ rows, columnRef, offsetIndex }) {
  return (
    <div ref={columnRef} className={styles.digit}>
      {rows.map((value, index) => (
        <div
          key={index}
          data-num=""
          className={index === offsetIndex ? `${styles.num} ${styles.offset}` : styles.num}
        >
          {value}
        </div>
      ))}
    </div>
  );
}

/**
 * Mechanical rolling counter from the reference: three digit columns that GSAP rolls vertically
 * (travel measured from rendered row heights) and a static "%". Decorative choreography, not
 * loading progress: hidden from assistive technology.
 */
export default function RollingCounter({ digitRefs }) {
  const setRef = (index) => (node) => {
    digitRefs.current[index] = node;
  };
  return (
    <div className={styles.counter} aria-hidden="true" data-testid="opening-counter">
      <Column rows={['0', '1']} columnRef={setRef(0)} offsetIndex={1} />
      <Column rows={TENS} columnRef={setRef(1)} offsetIndex={1} />
      <Column rows={UNITS} columnRef={setRef(2)} offsetIndex={-1} />
      <div className={styles.digit}>%</div>
    </div>
  );
}
