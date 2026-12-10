import { HERO_PORTRAIT_QUERY } from '../../../../config/heroCampaign.js';
import EditorialParallax from '../../../motion/EditorialParallax.jsx';
import styles from '../hero.module.css';

const NO_PLAYBACK = {
  containerRef: null,
  set: null,
  status: 'none',
  hasPlayed: false,
  videoProps: {},
  onSourceError: undefined,
};

/**
 * Single slide media surface: responsive <picture> poster painted immediately plus optional
 * muted inline HTML5 <video> when playable footage is configured and the slide is active.
 */
export default function HeroSlideMedia({
  slide,
  role,
  isFirst = false,
  isActive = true,
  direction = 1,
  playback = NO_PLAYBACK,
}) {
  const { containerRef, set, videoProps, onSourceError, status, hasPlayed } = playback;
  const { poster, focal, scrim = 0, backdropFit = 'cover' } = slide.media;
  const sourceList = set
    ? [set.webm && ['video/webm', set.webm], set.mp4 && ['video/mp4', set.mp4]].filter(Boolean)
    : [];

  return (
    <div
      ref={containerRef}
      className={styles.slideMedia}
      data-role={role}
      data-fit={backdropFit}
      data-theme={slide.textTheme || 'dark'}
      data-direction={direction > 0 ? 'next' : 'prev'}
      data-status={status}
      data-has-played={hasPlayed}
      data-testid={isActive ? 'hero-media' : 'hero-media-outgoing'}
      aria-hidden="true"
      style={{
        '--hero-focal-desktop': focal?.desktop,
        '--hero-focal-mobile': focal?.mobile,
        '--hero-scrim': scrim,
      }}
    >
      <EditorialParallax strength={24} className={styles.parallax}>
        <picture className={styles.picture}>
          {poster.mobile && <source media={HERO_PORTRAIT_QUERY} srcSet={poster.mobile} />}
          <img
            className={styles.poster}
            src={poster.desktop}
            alt=""
            width={poster.width}
            height={poster.height}
            fetchPriority={isFirst ? 'high' : 'auto'}
            decoding="async"
            data-testid={isActive ? 'hero-poster' : undefined}
          />
        </picture>
        {set && (
          <video
            {...videoProps}
            className={styles.video}
            loop
            data-testid={isActive ? 'hero-video' : undefined}
          >
            {sourceList.map(([type, src], index) => (
              <source
                key={src}
                src={src}
                type={type}
                onError={index === sourceList.length - 1 ? onSourceError : undefined}
              />
            ))}
          </video>
        )}
      </EditorialParallax>
    </div>
  );
}
