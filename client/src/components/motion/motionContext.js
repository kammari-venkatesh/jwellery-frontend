import { createContext, useContext } from 'react';

import { useMediaQuery } from '../../hooks/useMediaQuery.js';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const MotionContext = createContext(null);

/** { reduced, systemReduced, override, setOverride } — null outside a MotionProvider. */
export function useMotionPreference() {
  return useContext(MotionContext);
}

/** True when motion should be minimised (system preference or in-app override). */
export function useReducedMotion() {
  const context = useContext(MotionContext);
  const systemReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  return context ? context.reduced : systemReduced;
}
