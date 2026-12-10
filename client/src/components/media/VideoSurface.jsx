import { useState } from 'react';
import { CircleAlert, Pause, Play, Volume2, VolumeX } from 'lucide-react';

import InlineLoader from '../feedback/InlineLoader';
import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';

import { useVideoPlayback } from './useVideoPlayback.js';
import styles from './VideoSurface.module.css';

/**
 * Presentational frame: poster, status pill and control slot. Exported so the design system
 * can show every state (loading, paused, error) without real footage.
 */
export function VideoFrame({
  status,
  poster,
  posterAlt = '',
  ratio,
  objectPosition,
  hasPlayed = false,
  controls,
  overlay,
  children,
  label,
}) {
  return (
    <div
      className={styles.surface}
      data-status={status}
      data-has-played={hasPlayed}
      style={{ '--ratio': ratio, '--object-position': objectPosition }}
      role="group"
      aria-label={label}
    >
      {poster && <img className={styles.poster} src={poster} alt={posterAlt} decoding="async" />}
      {children}
      {status === 'loading' && (
        <div className={styles.statusLayer}>
          <span className={styles.statusPill}>
            <InlineLoader label="Loading video" showLabel />
          </span>
        </div>
      )}
      {status === 'error' && (
        <div className={styles.statusLayer}>
          <span className={styles.statusPill} role="status">
            <Icon icon={CircleAlert} size={14} />
            Video unavailable
          </span>
        </div>
      )}
      {overlay && <div className={styles.overlay}>{overlay}</div>}
      {controls && <div className={styles.controls}>{controls}</div>}
    </div>
  );
}

/**
 * Editorial background/feature video on native <video>.
 *
 * sources: { desktop: { mp4, webm? }, mobile?: { mp4, webm? } } — ONE set is chosen at mount
 * (mobile below 768px), so both sets are never downloaded. Posters: string or { desktop, mobile }.
 *
 * Behaviour: muted + playsInline + loop autoplay; accessible play/pause (WCAG 2.2.2) and optional
 * sound toggle; pauses outside the viewport and resumes only if the user had not paused it;
 * autoplay rejection falls back to the paused state with the poster; any load error shows the
 * poster with an "unavailable" status. Under reduced motion it never autoplays.
 */
export default function VideoSurface({
  sources,
  poster,
  posterAlt = '',
  label = 'Background video',
  ratio = '16 / 9',
  objectPosition = 'center',
  autoPlay = true,
  loop = true,
  allowSound = false,
  overlay,
}) {
  const playback = useVideoPlayback({ sources, poster, autoPlay });
  const {
    containerRef,
    set,
    posterSrc,
    hasPlayed,
    playing,
    togglePlay,
    videoProps,
    videoRef,
    onSourceError,
  } = playback;
  const [muted, setMuted] = useState(true);
  // Without sources this component reports "unavailable" (design-system contract).
  const status = playback.status === 'none' ? 'error' : playback.status;

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const controls =
    status === 'error' ? null : (
      <>
        {allowSound && (
          <IconButton
            icon={muted ? VolumeX : Volume2}
            label={muted ? 'Unmute video' : 'Mute video'}
            pressed={!muted}
            variant="surface"
            onClick={toggleSound}
          />
        )}
        <IconButton
          icon={playing ? Pause : Play}
          label={playing ? 'Pause video' : 'Play video'}
          variant="surface"
          onClick={togglePlay}
        />
      </>
    );

  return (
    <div ref={containerRef}>
      <VideoFrame
        status={status}
        poster={posterSrc}
        posterAlt={posterAlt}
        ratio={ratio}
        objectPosition={objectPosition}
        hasPlayed={hasPlayed}
        controls={controls}
        overlay={overlay}
        label={label}
      >
        {set && (
          <video {...videoProps} className={styles.video} loop={loop}>
            {set.webm && <source src={set.webm} type="video/webm" />}
            {/* Errors fire on <source>, not <video>; the last source failing means no playable source. */}
            {set.mp4 && <source src={set.mp4} type="video/mp4" onError={onSourceError} />}
          </video>
        )}
      </VideoFrame>
    </div>
  );
}
