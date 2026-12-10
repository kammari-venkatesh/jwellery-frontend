import { useEffect, useRef } from 'react';

import { useMediaQuery } from '../../hooks/useMediaQuery.js';

import { useReducedMotion } from './motionContext.js';
import styles from './motion.module.css';

/**
 * Restrained parallax on native scroll. Listens to scroll only while the element is near
 * the viewport, batches work in requestAnimationFrame and writes a CSS custom property
 * (no React re-render per frame). Off under reduced motion and, by default, below 768px.
 */
export default function EditorialParallax({
  strength = 48,
  disableOnMobile = true,
  className = '',
  children,
}) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const reduced = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const enabled = !reduced && !(disableOnMobile && isMobile);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return undefined;
    if (!enabled || !('IntersectionObserver' in window)) {
      inner.style.removeProperty('--parallax-y');
      inner.style.removeProperty('--parallax-scale');
      return undefined;
    }

    let frame = 0;
    let listening = false;

    const update = () => {
      frame = 0;
      const rect = outer.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      // -1 when the element's centre is at the bottom edge, +1 at the top edge.
      const progress = Math.max(
        -1,
        Math.min(1, (viewport / 2 - (rect.top + rect.height / 2)) / viewport),
      );
      inner.style.setProperty('--parallax-y', `${(progress * strength).toFixed(2)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Scale slightly so translated edges never reveal empty space.
    const height = outer.getBoundingClientRect().height || 1;
    inner.style.setProperty('--parallax-scale', String(1 + (strength * 2) / height));

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !listening) {
        listening = true;
        window.addEventListener('scroll', onScroll, { passive: true });
        update();
      } else if (!entry.isIntersecting && listening) {
        listening = false;
        window.removeEventListener('scroll', onScroll);
      }
    });
    observer.observe(outer);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [enabled, strength]);

  return (
    <div
      ref={outerRef}
      className={`${styles.parallax} ${className}`}
      data-parallax={enabled ? 'on' : 'off'}
    >
      <div ref={innerRef} className={styles.parallaxInner}>
        {children}
      </div>
    </div>
  );
}
