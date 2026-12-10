import { useEffect, useRef, useState } from 'react';

function longestTransitionMs(node) {
  const style = getComputedStyle(node);
  const toMs = (value) =>
    value.split(',').map((part) => {
      const trimmed = part.trim();
      const number = parseFloat(trimmed) || 0;
      return trimmed.endsWith('ms') ? number : number * 1000;
    });
  const durations = toMs(style.transitionDuration || '0s');
  const delays = toMs(style.transitionDelay || '0s');
  return Math.max(0, ...durations.map((duration, i) => duration + (delays[i] ?? delays[0] ?? 0)));
}

/**
 * Keeps an element mounted while it animates out.
 * - `mounted`: render the element (open, or still running its exit transition).
 * - `visible`: apply the "open" styles (set two frames after mount so CSS transitions run).
 *
 * `mounted` is derived as `open || exiting`, so a late exit callback can never unmount an
 * element that has been reopened in the meantime. Exit completion is read from the element's
 * own `transitionend` (with a timeout fallback), so durations live only in CSS.
 */
export function usePresence(open, { reducedMotion = false } = {}) {
  const nodeRef = useRef(null);
  const [exiting, setExiting] = useState(false);
  const [visible, setVisible] = useState(open);
  const [previousOpen, setPreviousOpen] = useState(open);

  // State adjustment during render (not in an effect) when `open` changes.
  if (open !== previousOpen) {
    setPreviousOpen(open);
    setExiting(!open);
  }

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let removeListener = () => {};

    if (open) {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setVisible(true));
      });
    } else if (exiting) {
      frame = requestAnimationFrame(() => {
        setVisible(false);
        const node = nodeRef.current;
        const duration = node && !reducedMotion ? longestTransitionMs(node) : 0;
        if (duration === 0) {
          setExiting(false);
          return;
        }
        const finish = (event) => {
          if (event && event.target !== node) return;
          clearTimeout(timer);
          node.removeEventListener('transitionend', finish);
          setExiting(false);
        };
        node.addEventListener('transitionend', finish);
        removeListener = () => node.removeEventListener('transitionend', finish);
        timer = setTimeout(finish, duration + 60);
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      removeListener();
    };
  }, [open, exiting, reducedMotion]);

  return { mounted: open || exiting, visible: open && visible, nodeRef };
}
