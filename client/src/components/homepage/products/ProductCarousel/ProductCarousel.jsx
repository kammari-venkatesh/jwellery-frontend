import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { ProductCard } from '../../../commerce';
import { useReducedMotion } from '../../../motion';
import IconButton from '../../../ui/IconButton.jsx';

import styles from './ProductCarousel.module.css';

/**
 * Horizontal native scroll-snap product gallery with minimal controls and progress bar.
 * Never auto-rotates; reuses Phase 04 ProductCard with shared wishlist & Quick View callbacks.
 */
export default function ProductCarousel({
  products,
  label = 'New arrivals products',
  isWishlisted,
  onWishlistToggle,
  onQuickView,
}) {
  const trackRef = useRef(null);
  const reduced = useReducedMotion();
  const [scrollState, setScrollState] = useState({
    canPrev: false,
    canNext: true,
    progress: 0,
    visibleRatio: 0.55,
  });

  const syncMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1;
    const progress = max > 1 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 1;
    setScrollState({
      canPrev: el.scrollLeft > 2,
      canNext: max > 2 && el.scrollLeft < max - 2,
      progress,
      visibleRatio: ratio,
    });
  }, []);

  useEffect(() => {
    syncMetrics();
    const el = trackRef.current;
    if (!el) return undefined;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncMetrics);
    };
    el.addEventListener('scroll', onScroll, { passive: true });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncMetrics) : null;
    ro?.observe(el);
    window.addEventListener('resize', syncMetrics, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', onScroll);
      ro?.disconnect();
      window.removeEventListener('resize', syncMetrics);
    };
  }, [syncMetrics, products.length]);

  const stepBy = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const firstItem = el.querySelector('li');
    const step = firstItem
      ? firstItem.getBoundingClientRect().width * (window.innerWidth >= 1024 ? 2 : 1) + 20
      : el.clientWidth * 0.75;
    el.scrollBy({
      left: direction * step,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className={styles.wrap}>
      <ul
        ref={trackRef}
        className={styles.track}
        aria-label={label}
        role="list"
        data-testid="new-arrivals-track"
      >
        {products.map((product, index) => (
          <li
            key={product.id}
            className={styles.item}
            style={{ '--card-index': Math.min(index, 5) }}
          >
            <ProductCard
              product={product}
              loading={Boolean(product.placeholder)}
              wishlisted={isWishlisted?.(product.id)}
              onWishlistChange={(next) => onWishlistToggle?.(product.id, next)}
              onQuickView={onQuickView}
              showCompareAt={false}
            />
          </li>
        ))}
      </ul>

      <div className={styles.controls} data-testid="new-arrivals-controls">
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="New arrivals scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollState.progress * 100)}
          data-progress={Math.round(scrollState.progress * 100)}
        >
          <span
            className={styles.progressFill}
            style={{
              '--fill-scale':
                scrollState.visibleRatio + (1 - scrollState.visibleRatio) * scrollState.progress,
            }}
          />
        </div>

        <div className={styles.arrows}>
          <IconButton
            icon={ArrowLeft}
            label="Previous new arrivals"
            variant="ghost"
            size="md"
            disabled={!scrollState.canPrev}
            onClick={() => stepBy(-1)}
          />
          <IconButton
            icon={ArrowRight}
            label="Next new arrivals"
            variant="ghost"
            size="md"
            disabled={!scrollState.canNext}
            onClick={() => stepBy(1)}
          />
        </div>
      </div>
    </div>
  );
}
