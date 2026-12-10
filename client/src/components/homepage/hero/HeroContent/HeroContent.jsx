import { Fragment } from 'react';
import { ArrowRight } from 'lucide-react';

import Button from '../../../ui/Button.jsx';
import styles from '../hero.module.css';

function SlideCopy({ slide, titleId, isOutgoing = false }) {
  const { eyebrow, headline, supporting, cta, align = 'left', textTheme = 'dark' } = slide;
  const lines = Array.isArray(headline) ? headline : [headline];

  return (
    <div
      className={styles.content}
      data-align={align}
      data-theme={textTheme}
      data-copy-state={isOutgoing ? 'exiting' : 'entering'}
      aria-hidden={isOutgoing || undefined}
      inert={isOutgoing ? true : undefined}
    >
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      {isOutgoing ? (
        <p className={styles.title}>
          {lines.map((line, index) => (
            <Fragment key={line}>
              {index > 0 && ' '}
              <span className={styles.line}>
                <span className={styles.lineInner} style={{ '--line': index }}>
                  {line}
                </span>
              </span>
            </Fragment>
          ))}
        </p>
      ) : (
        <h1 id={titleId} className={styles.title}>
          {lines.map((line, index) => (
            <Fragment key={line}>
              {/* A real space keeps the words apart in the accessible name and on copy. */}
              {index > 0 && ' '}
              <span className={styles.line}>
                <span className={styles.lineInner} style={{ '--line': index }}>
                  {line}
                </span>
              </span>
            </Fragment>
          ))}
        </h1>
      )}
      {supporting && <p className={styles.supporting}>{supporting}</p>}
      {cta && (
        <div className={styles.actions} data-entrance-step={isOutgoing ? undefined : 'last'}>
          <Button
            to={cta.to}
            variant="primary"
            size="lg"
            iconEnd={ArrowRight}
            className={styles.cta}
            tabIndex={isOutgoing ? -1 : undefined}
          >
            {cta.label}
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Editorial slide typography layer. Keeps a single semantic <h1> on the active slide while
 * optionally animating the outgoing copy cleanly off-stage.
 */
export default function HeroContent({ slide, outgoingSlide, cycle, titleId }) {
  return (
    <div className={styles.inner}>
      {outgoingSlide && (
        <SlideCopy key={`out-${outgoingSlide.id}-${cycle}`} slide={outgoingSlide} isOutgoing />
      )}
      <SlideCopy key={`in-${slide.id}-${cycle}`} slide={slide} titleId={titleId} />
    </div>
  );
}
