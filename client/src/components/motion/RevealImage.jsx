import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';
import { useInView } from './useInView.js';

const DURATIONS = {
  standard: 'var(--duration-standard)',
  editorial: 'var(--duration-editorial)',
  cinematic: 'var(--duration-cinematic)',
};

/** Image revealed through a directional clipping mask. Dimensions are fixed by `ratio`. */
export default function RevealImage({
  src,
  alt,
  ratio = '4 / 5',
  direction = 'up',
  duration = 'cinematic',
  scale = true,
  delay = 0,
  className = '',
  imgProps,
}) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView({ disabled: reduced, threshold: 0.25 });

  return (
    <figure
      ref={ref}
      className={`${styles.revealImage} ${className}`}
      data-revealed={inView}
      style={{
        aspectRatio: ratio,
        '--reveal-duration': DURATIONS[duration],
        '--reveal-delay': `${delay}ms`,
      }}
    >
      <div className={styles.revealMask} data-direction={direction} data-scale={scale}>
        <img src={src} alt={alt} loading="lazy" decoding="async" {...imgProps} />
      </div>
    </figure>
  );
}
