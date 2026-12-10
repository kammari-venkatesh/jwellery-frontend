import { RotateCcw } from 'lucide-react';

import Button from '../../components/ui/Button.jsx';

import styles from './ds.module.css';

/** One numbered reference section with intro, live examples and usage/a11y notes. */
export function DsSection({ id, number, title, intro, usage, a11y, onReplay, children }) {
  return (
    <section
      id={id}
      className={styles.section}
      aria-labelledby={`${id}-title`}
      data-ds-section={id}
    >
      <header className={styles.sectionHeader}>
        <p className="text-eyebrow" style={{ margin: 0 }}>
          {String(number).padStart(2, '0')}
        </p>
        <div className={styles.sectionTitleRow}>
          <h2 id={`${id}-title`} className={styles.sectionTitle}>
            {title}
          </h2>
          {onReplay && (
            <Button variant="secondary" size="sm" iconStart={RotateCcw} onClick={onReplay}>
              Replay
            </Button>
          )}
        </div>
        {intro && <p className={styles.sectionIntro}>{intro}</p>}
      </header>
      {children}
      {(usage || a11y) && (
        <div className={styles.notes}>
          {usage && (
            <div>
              <h3>Usage</h3>
              <ul>
                {usage.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {a11y && (
            <div>
              <h3>Accessibility</h3>
              <ul>
                {a11y.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** Labelled example. `test` marks a simulated state (e.g. video with no real footage). */
export function Demo({ label, test = false, tone, flush = false, children, className = '' }) {
  return (
    <div className={`${styles.demo} ${className}`}>
      {label && (
        <p className={styles.demoLabel}>
          {label}
          {test && <span className={styles.testBadge}>Test state</span>}
        </p>
      )}
      <div className={styles.demoSurface} data-tone={tone} data-flush={flush}>
        {children}
      </div>
    </div>
  );
}

export function Row({ children, style }) {
  return (
    <div className={styles.row} style={style}>
      {children}
    </div>
  );
}

export function Code({ children }) {
  return <code className={styles.code}>{children}</code>;
}
