import { useCallback, useEffect, useRef, useState } from 'react';

import { useReducedMotion } from '../motion/motionContext.js';

export const MOBILE_VIDEO_QUERY = '(max-width: 767px)';

function matches(query) {
  return typeof window !== 'undefined' && window.matchMedia?.(query).matches === true;
}

/** One source set for the current viewport (`mobileQuery`): both sets are never downloaded. */
export function pickSourceSet(sources, mobileQuery = MOBILE_VIDEO_QUERY) {
  if (!sources) return null;
  const set = (matches(mobileQuery) && sources.mobile) || sources.desktop || sources.mobile || null;
  return set && (set.mp4 || set.webm) ? set : null;
}

export function pickPoster(poster, mobileQuery = MOBILE_VIDEO_QUERY) {
  if (!poster || typeof poster === 'string') return poster ?? null;
  return (matches(mobileQuery) && poster.mobile) || poster.desktop || poster.mobile || null;
}

/**
 * Playback state machine shared by VideoSurface and the homepage hero.
 *
 * status: 'none' (no playable sources configured: poster only) · 'loading' · 'playing' ·
 * 'paused' · 'error'. Sources and poster are chosen once at mount; remount (e.g. with a `key`)
 * to switch sets across the mobile breakpoint.
 *
 * - Muted, inline autoplay unless reduced motion is on; an autoplay refusal leaves it paused on
 *   the poster with a working play control.
 * - Pauses when less than `visibleRatio` of the container is on screen, and while the page is
 *   hidden; resumes only if the viewer had not paused it themselves.
 * - `hold`: buffer as if autoplaying but do not start yet (the opening overlay is covering the
 *   page); playback starts from the beginning the moment the hold is released.
 */
export function useVideoPlayback({
  sources,
  poster,
  autoPlay = true,
  visibleRatio = 0.25,
  mobileQuery = MOBILE_VIDEO_QUERY,
  hold = false,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const userPausedRef = useRef(false);
  const systemPausedRef = useRef(false);
  const reduced = useReducedMotion();
  const [set] = useState(() => pickSourceSet(sources, mobileQuery));
  const [posterSrc] = useState(() => pickPoster(poster, mobileQuery));
  const [status, setStatus] = useState(set ? 'loading' : 'none');
  const [hasPlayed, setHasPlayed] = useState(false);

  const shouldAutoplay = autoPlay && !reduced;
  const autoplayNow = shouldAutoplay && !hold;
  const heldRef = useRef(hold);

  const tryPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => setStatus((current) => (current === 'error' ? current : 'paused')));
    }
  }, []);

  /** Pause for a system reason (off-screen, hidden tab); resume later unless the user paused. */
  const systemPause = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) {
      systemPausedRef.current = true;
      video.pause();
    }
  }, []);
  const systemResume = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.paused || userPausedRef.current) return;
    if (autoplayNow || systemPausedRef.current) {
      systemPausedRef.current = false;
      tryPlay();
    }
  }, [autoplayNow, tryPlay]);

  // Hold released (opening overlay handed over): start now, unless the viewer paused it.
  useEffect(() => {
    const wasHeld = heldRef.current;
    heldRef.current = hold;
    if (!wasHeld || hold || !shouldAutoplay || userPausedRef.current) return;
    const video = videoRef.current;
    if (video?.paused && !document.hidden) tryPlay();
  }, [hold, shouldAutoplay, tryPlay]);

  useEffect(() => {
    const node = containerRef.current;
    if (!set || !node || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= visibleRatio;
        if (visible) systemResume();
        else systemPause();
      },
      { threshold: [0, visibleRatio] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [set, visibleRatio, systemPause, systemResume]);

  useEffect(() => {
    if (!set) return undefined;
    const onVisibility = () => (document.hidden ? systemPause() : systemResume());
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [set, systemPause, systemResume]);

  // Reduced motion switched on mid-playback: stop (the viewer can still press play).
  useEffect(() => {
    if (reduced && videoRef.current && !videoRef.current.paused) videoRef.current.pause();
  }, [reduced]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      tryPlay();
    } else {
      userPausedRef.current = true;
      systemPausedRef.current = false;
      video.pause();
    }
  }, [tryPlay]);

  const onError = () => setStatus('error');
  const settleIfManual = () =>
    setStatus((current) => (current === 'loading' && !shouldAutoplay ? 'paused' : current));

  /** Spread onto the <video>; sources are rendered by the caller from `set`. */
  const videoProps = {
    ref: videoRef,
    muted: true,
    playsInline: true,
    autoPlay: autoplayNow,
    preload: shouldAutoplay ? 'auto' : 'metadata',
    poster: posterSrc ?? undefined,
    'aria-hidden': true,
    tabIndex: -1,
    disablePictureInPicture: true,
    onPlaying: () => {
      setStatus('playing');
      setHasPlayed(true);
    },
    onPause: () => setStatus((current) => (current === 'error' ? current : 'paused')),
    onWaiting: () => setStatus((current) => (current === 'playing' ? 'loading' : current)),
    onCanPlay: settleIfManual,
    onLoadedMetadata: settleIfManual,
    onLoadedData: settleIfManual,
    onError,
  };

  return {
    containerRef,
    videoRef,
    set,
    posterSrc,
    status,
    hasPlayed,
    playing: status === 'playing',
    canControl: Boolean(set) && status !== 'error',
    togglePlay,
    videoProps,
    onSourceError: onError,
  };
}
