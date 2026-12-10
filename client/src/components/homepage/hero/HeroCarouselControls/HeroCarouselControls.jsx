import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

import Icon from '../../../ui/Icon.jsx';
import styles from '../hero.module.css';

const pad = (n) => String(n).padStart(2, '0');

/**
 * Minimal luxury carousel controls inspired by editorial fashion campaigns:
 *   01 ————— 04   ‹  ⏸  ›
 * All buttons keep ≥44×44px touch targets with thin-stroke Lucide icons and no visual clutter.
 */
export default function HeroCarouselControls({
  activeIndex,
  total,
  duration,
  cycle,
  autoplaying,
  userPaused,
  onPrev,
  onNext,
  onTogglePause,
}) {
  if (total <= 1) return null;

  return (
    <div
      className={styles.carouselControls}
      data-playing={autoplaying}
      data-testid="hero-carousel-controls"
      role="group"
      aria-label="Campaign slides"
    >
      <div className={styles.counter} aria-hidden="true">
        <span className={styles.counterIndex}>{pad(activeIndex + 1)}</span>
        <span className={styles.progressTrack}>
          <span
            key={`${activeIndex}-${cycle}`}
            className={styles.progressFill}
            style={{ '--slide-duration': `${duration}ms` }}
          />
        </span>
        <span className={styles.counterTotal}>{pad(total)}</span>
      </div>

      <div className={styles.controlButtons}>
        <button
          type="button"
          className={styles.controlButton}
          onClick={onPrev}
          aria-label="Previous campaign slide"
        >
          <Icon icon={ChevronLeft} size={17} />
        </button>
        <button
          type="button"
          className={styles.controlButton}
          onClick={onTogglePause}
          aria-label={userPaused ? 'Resume campaign carousel' : 'Pause campaign carousel'}
          aria-pressed={userPaused}
        >
          <Icon icon={userPaused ? Play : Pause} size={15} />
        </button>
        <button
          type="button"
          className={styles.controlButton}
          onClick={onNext}
          aria-label="Next campaign slide"
        >
          <Icon icon={ChevronRight} size={17} />
        </button>
      </div>
    </div>
  );
}
