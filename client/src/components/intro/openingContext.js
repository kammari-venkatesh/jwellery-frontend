import { createContext, useContext } from 'react';

/**
 * `active`: the opening overlay still owns the screen; the homepage holds its motion.
 * `mediaHeld`: the hero film stays buffered but unstarted (released slightly before `active`,
 *   as the frame's last sliver leaves, so the uncovered hero is already moving).
 * `played`: the opening runs (or ran) on this page view, so the hero skips its own veil.
 */
export const OpeningContext = createContext(
  Object.freeze({ active: false, mediaHeld: false, played: false }),
);

export function useOpeningState() {
  return useContext(OpeningContext);
}
