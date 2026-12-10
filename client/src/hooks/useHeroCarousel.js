import { useCallback, useEffect, useRef, useState } from 'react';

import { useReducedMotion } from '../components/motion/motionContext.js';
import { HERO_PORTRAIT_QUERY } from '../config/heroCampaign.js';
import { useMediaQuery } from './useMediaQuery.js';

const TRANSITION_MS = 950;
const SWIPE_THRESHOLD_PX = 44;

/**
 * Four-slide editorial carousel controller:
 * - Auto-advances on each slide's configured duration when active, visible and unpaused.
 * - Pauses on pointer hover, internal keyboard focus, hidden tabs, offscreen scroll, or
 *   reduced motion. An explicit user pause persists until the user resumes manually.
 * - Preloads only the next slide's matching viewport poster to avoid eager multi-slide downloads.
 */
export function useHeroCarousel({
  slides,
  initialIndex = 0,
  entranceComplete = true,
  containerRef = null,
}) {
  const reduced = useReducedMotion();
  const isPortrait = useMediaQuery(HERO_PORTRAIT_QUERY);
  const total = slides.length;

  const [state, setState] = useState({
    activeIndex: initialIndex,
    previousIndex: null,
    direction: 1,
    cycle: 0,
    announcement: '',
  });

  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusedInside, setFocusedInside] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [hiddenTab, setHiddenTab] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const transitionTimerRef = useRef(null);
  const touchStartRef = useRef(null);

  const autoplaying =
    total > 1 &&
    entranceComplete &&
    !reduced &&
    !userPaused &&
    !hovered &&
    !focusedInside &&
    !hiddenTab &&
    !offscreen;

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const goTo = useCallback(
    (targetIndex, { direction = 1, announce = true } = {}) => {
      if (total <= 1) return;
      const next = ((targetIndex % total) + total) % total;
      clearTransitionTimer();

      setState((current) => {
        if (next === current.activeIndex) return current;
        const slide = slides[next];
        return {
          activeIndex: next,
          previousIndex: reduced ? null : current.activeIndex,
          direction,
          cycle: current.cycle + 1,
          announcement: announce
            ? `Slide ${next + 1} of ${total}: ${slide.headline.join(' ')}`
            : '',
        };
      });

      if (!reduced) {
        transitionTimerRef.current = window.setTimeout(() => {
          setState((current) => ({ ...current, previousIndex: null }));
          transitionTimerRef.current = null;
        }, TRANSITION_MS);
      }
    },
    [clearTransitionTimer, reduced, slides, total],
  );

  const next = useCallback(
    ({ announce = true } = {}) => {
      goTo(state.activeIndex + 1, { direction: 1, announce });
    },
    [goTo, state.activeIndex],
  );

  const prev = useCallback(
    ({ announce = true } = {}) => {
      goTo(state.activeIndex - 1, { direction: -1, announce });
    },
    [goTo, state.activeIndex],
  );

  const togglePause = useCallback(() => {
    setUserPaused((paused) => !paused);
  }, []);

  // Auto-advance timer: resets cleanly whenever activeIndex or autoplaying status changes.
  useEffect(() => {
    if (!autoplaying) return undefined;
    const duration = slides[state.activeIndex]?.duration ?? 6500;
    const timer = window.setTimeout(() => {
      goTo(state.activeIndex + 1, { direction: 1, announce: false });
    }, duration);
    return () => window.clearTimeout(timer);
  }, [autoplaying, goTo, slides, state.activeIndex]);

  // Tab visibility pause.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibility = () => setHiddenTab(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Viewport visibility pause (when scrolled away).
  useEffect(() => {
    const node = containerRef?.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting || entry.intersectionRatio < 0.25),
      { threshold: [0, 0.25] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [containerRef]);

  // Intelligent preload of ONLY the next slide's matching viewport poster.
  useEffect(() => {
    if (total <= 1 || typeof Image === 'undefined') return;
    const nextSlide = slides[(state.activeIndex + 1) % total];
    const poster = nextSlide?.media?.poster;
    const src = isPortrait ? poster?.mobile || poster?.desktop : poster?.desktop;
    if (src) {
      const img = new Image();
      img.src = src;
    }
  }, [isPortrait, slides, state.activeIndex, total]);

  // Cleanup transition timer on unmount.
  useEffect(() => () => clearTransitionTimer(), [clearTransitionTimer]);

  const onMouseEnter = useCallback(() => setHovered(true), []);
  const onMouseLeave = useCallback(() => setHovered(false), []);

  const onFocus = useCallback(() => setFocusedInside(true), []);
  const onBlur = useCallback((event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusedInside(false);
    }
  }, []);

  const onKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      }
    },
    [next, prev],
  );

  const onTouchStart = useCallback((event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (event) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const touch = event.changedTouches?.[0];
      if (!start || !touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) next();
        else prev();
      }
    },
    [next, prev],
  );

  return {
    activeIndex: state.activeIndex,
    previousIndex: state.previousIndex,
    direction: state.direction,
    cycle: state.cycle,
    announcement: state.announcement,
    total,
    autoplaying,
    userPaused,
    next,
    prev,
    goTo,
    togglePause,
    handlers: {
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      onKeyDown,
      onTouchStart,
      onTouchEnd,
    },
  };
}
