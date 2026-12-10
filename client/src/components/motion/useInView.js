import { useEffect, useRef, useState } from 'react';

/**
 * Viewport detection with IntersectionObserver. With `once` (default) the observer
 * disconnects after the first intersection, so re-renders and scrolling never replay it.
 * Without IntersectionObserver support, content is treated as visible immediately.
 */
export function useInView({
  once = true,
  threshold = 0.2,
  rootMargin = '0px 0px -8% 0px',
  disabled = false,
} = {}) {
  const ref = useRef(null);
  const supported = typeof window !== 'undefined' && 'IntersectionObserver' in window;
  const [observedInView, setObservedInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (disabled || !supported || !node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setObservedInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setObservedInView(false);
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [once, threshold, rootMargin, disabled, supported]);

  return [ref, disabled || !supported || observedInView];
}
