import { useEffect } from 'react';

/** `7rem` / `88px` → pixels (the header offset token is in rem). */
function readLength(value) {
  const amount = parseFloat(value);
  if (!Number.isFinite(amount)) return 0;
  if (value.trim().endsWith('rem')) {
    return amount * parseFloat(getComputedStyle(document.documentElement).fontSize || '16');
  }
  return amount;
}

/**
 * Desktop sticky column without a nested scroll area. A column that fits the viewport below the
 * header sticks at the header offset (CSS default). A taller column gets a negative `--column-top`
 * so it scrolls with the page until its bottom is reached, then holds there: every part stays
 * reachable by normal page scrolling, never by an inner scrollbar.
 */
export function useStickyColumn(ref, { gap = 24, enabled = true } = {}) {
  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node || typeof ResizeObserver === 'undefined') return undefined;
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = readLength(getComputedStyle(node).getPropertyValue('--sticky-offset'));
        const available = window.innerHeight - offset - gap * 2;
        if (node.offsetHeight > available) {
          node.style.setProperty(
            '--column-top',
            `${window.innerHeight - node.offsetHeight - gap}px`,
          );
        } else {
          node.style.removeProperty('--column-top');
        }
      });
    };

    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener('resize', update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', update);
      node.style.removeProperty('--column-top');
    };
  }, [ref, gap, enabled]);
}
