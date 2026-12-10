import { useCallback, useEffect, useState } from 'react';

import { useReducedMotion } from '../components/motion/motionContext.js';
import { readSessionFlag, writeSessionFlag } from '../utils/sessionFlag.js';

export const INTRO_SEEN_KEY = 'storefront:intro-seen';
/** Safety net: content is final even if no animationend arrives (e.g. animations disabled). */
const COMPLETE_FALLBACK_MS = 4000;

/**
 * Hero entrance choreography state. The sequence itself is CSS (CinematicHero.module.css);
 * this hook only decides which sequence runs, once, at mount:
 *   'intro' — first homepage visit this session: brand introduction, then the hero entrance;
 *   'enter' — later visits: the hero entrance alone (the introduction never replays);
 *   'none'  — reduced motion: everything is in its final state immediately.
 * Elements report their own animationend; `data-entrance-step="veil"` ends the introduction
 * layer and `"last"` marks the entrance complete.
 * `held`: the opening overlay still covers the page; the CSS sequence is paused (data-held) and
 * the fallback timer waits, so the entrance plays when the overlay hands over.
 */
export function useHeroEntrance({ introduction = true, held = false } = {}) {
  const reduced = useReducedMotion();
  const [mode] = useState(() => {
    if (reduced) return 'none';
    return introduction && !readSessionFlag(INTRO_SEEN_KEY) ? 'intro' : 'enter';
  });
  const [introVisible, setIntroVisible] = useState(mode === 'intro');
  const [complete, setComplete] = useState(mode === 'none');

  useEffect(() => {
    if (mode === 'intro') writeSessionFlag(INTRO_SEEN_KEY, true);
  }, [mode]);

  useEffect(() => {
    if (complete || held) return undefined;
    const timer = window.setTimeout(() => {
      setIntroVisible(false);
      setComplete(true);
    }, COMPLETE_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [complete, held]);

  const onAnimationEnd = useCallback((event) => {
    const step = event.target?.dataset?.entranceStep;
    if (step === 'veil') setIntroVisible(false);
    else if (step === 'last') setComplete(true);
  }, []);

  return { mode, introVisible, complete, onAnimationEnd };
}
