import { useCallback, useState } from 'react';

import { useVideoPlayback } from '../components/media/useVideoPlayback.js';
import { HERO_PORTRAIT_QUERY } from '../config/heroCampaign.js';
import { readSessionFlag, writeSessionFlag } from '../utils/sessionFlag.js';

export const HERO_PAUSED_KEY = 'storefront:hero-video-paused';

/**
 * Hero playback: the shared video state machine (useVideoPlayback) with the hero's rules —
 * portrait sources on portrait layouts, pauses when less than 35% of the hero is visible or the
 * tab is hidden, and a manual pause that persists for the session (no autoplay on return).
 * `hold` keeps it buffered but unstarted while the opening overlay covers the page.
 */
export function useHeroPlayback(sources, { hold = false } = {}) {
  const [pausedByViewer] = useState(() => readSessionFlag(HERO_PAUSED_KEY));
  const playback = useVideoPlayback({
    sources,
    autoPlay: !pausedByViewer,
    visibleRatio: 0.35,
    mobileQuery: HERO_PORTRAIT_QUERY,
    hold,
  });
  const { playing, togglePlay } = playback;

  const toggle = useCallback(() => {
    writeSessionFlag(HERO_PAUSED_KEY, playing);
    togglePlay();
  }, [playing, togglePlay]);

  return { ...playback, togglePlay: toggle };
}
