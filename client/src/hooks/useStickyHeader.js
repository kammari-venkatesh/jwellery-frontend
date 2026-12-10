import { useEffect, useRef, useState } from 'react';

/**
 * Reports whether the page has scrolled past a sentinel element (the "compact" header state).
 *
 * - One IntersectionObserver, no scroll listener: no per-frame work and no layout reads.
 * - The compact state never changes layout (the header compacts with transforms inside a
 *   fixed-height box, see SiteHeader), so toggling it cannot move the sentinel and cause the
 *   flicker that height-changing sticky headers get around their threshold.
 */
export function useStickyHeader() {
  const sentinelRef = useRef(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setCompact(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return { sentinelRef, compact };
}
