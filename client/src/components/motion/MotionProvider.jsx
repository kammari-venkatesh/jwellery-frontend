import { useEffect, useMemo, useState } from 'react';

import { useMediaQuery } from '../../hooks/useMediaQuery.js';

import { MotionContext, REDUCED_MOTION_QUERY } from './motionContext.js';

/**
 * Motion preferences. The system setting always wins; `override` can only REDUCE motion
 * (it never forces animation on someone who asked for less). The override is mirrored to
 * html[data-motion='reduced'] so CSS tokens and the global safety net follow it.
 */
export default function MotionProvider({ children, initialOverride = 'system' }) {
  const systemReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const [override, setOverride] = useState(initialOverride);
  const reduced = systemReduced || override === 'reduced';

  useEffect(() => {
    const root = document.documentElement;
    if (override === 'reduced') root.dataset.motion = 'reduced';
    else delete root.dataset.motion;
    return () => {
      delete root.dataset.motion;
    };
  }, [override]);

  const value = useMemo(
    () => ({ reduced, systemReduced, override, setOverride }),
    [reduced, systemReduced, override],
  );
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
