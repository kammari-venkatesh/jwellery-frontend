import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react';

import { useReducedMotion } from '../motion/motionContext.js';
import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';

import styles from './product.module.css';
import { ROLE_LABELS } from './productCopy.js';
import ProductThumbnailNavigation from './ProductThumbnailNavigation.jsx';

/**
 * Product photography gallery (reusable; no product logic inside).
 *
 * - One native scroll-snap track for every viewport: touch swipe, trackpad and keyboard all move
 *   the same slides; no autoplay. Thumbnails (tablet/desktop) and a hairline progress (mobile).
 * - Only the real photographs passed in `images`; never duplicated or colour-shifted views.
 * - Reserved 4:5 frame (no layout shift); `object-fit: contain` never crops the jewellery.
 * - Failed images show a labelled placeholder instead of a broken icon.
 * - `illustrative` photographs are captioned honestly; `note` adds a page-level caption.
 */
export default function ProductGallery({ images, productName, note, onOpenViewer }) {
  const trackRef = useRef(null);
  const frameRef = useRef(0);
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState(() => new Set());
  const count = images.length;
  const active = images[activeIndex] ?? images[0];

  const scrollToIndex = useCallback(
    (index) => {
      const track = trackRef.current;
      const next = Math.max(0, Math.min(count - 1, index));
      setActiveIndex(next);
      if (!track) return;
      track.scrollTo({ left: next * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    },
    [count, reduced],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const onScroll = () => {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        if (!track.clientWidth) return;
        const index = Math.round(track.scrollLeft / track.clientWidth);
        setActiveIndex((prev) => (prev === index ? prev : Math.max(0, Math.min(count - 1, index))));
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frameRef.current);
      track.removeEventListener('scroll', onScroll);
    };
  }, [count]);

  const onStageKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToIndex(activeIndex - 1);
    }
  };

  const markFailed = (index) =>
    setFailed((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));

  const captions = [
    active?.subject === 'illustrative'
      ? 'Illustrative image. Photography of this exact piece is being prepared.'
      : null,
    note,
  ].filter(Boolean);

  if (count === 0) {
    // No approved photograph for this piece yet: a labelled placeholder in the reserved frame.
    return (
      <div className={styles.gallery} data-has-thumbs="false" data-testid="product-gallery">
        <div className={styles.stageColumn}>
          <div className={styles.stage}>
            <div className={styles.slide}>
              <div
                className={styles.imageFallback}
                role="img"
                aria-label={`Photography of ${productName} is being prepared`}
              >
                <Icon icon={ImageOff} size={28} />
                <span>Photography in preparation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gallery} data-has-thumbs={count > 1} data-testid="product-gallery">
      <div className={styles.stageColumn}>
        <div
          className={styles.stage}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${productName} images`}
          onKeyDown={onStageKeyDown}
        >
          <div ref={trackRef} className={styles.track} data-testid="gallery-track">
            {images.map((image, index) => {
              const current = index === activeIndex;
              const label = `Image ${index + 1} of ${count}`;
              return (
                <div
                  key={image.src}
                  className={styles.slide}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={label}
                  inert={!current}
                >
                  {failed.has(index) ? (
                    <div className={styles.imageFallback} role="img" aria-label={image.alt}>
                      <Icon icon={ImageOff} size={28} />
                      <span>Image unavailable</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles.slideButton}
                      aria-label={`Open ${label.toLowerCase()} in full screen: ${image.alt}`}
                      onClick={() => onOpenViewer?.(index)}
                    >
                      <img
                        className={styles.slideImage}
                        src={image.src}
                        alt={image.alt}
                        width="800"
                        height="1000"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                        decoding={index === 0 ? 'sync' : 'async'}
                        draggable="false"
                        onError={() => markFailed(index)}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {count > 1 && (
            <>
              <span className={styles.stageNav} data-direction="prev">
                <IconButton
                  icon={ArrowLeft}
                  label="Previous image"
                  variant="surface"
                  size="sm"
                  disabled={activeIndex === 0}
                  onClick={() => scrollToIndex(activeIndex - 1)}
                />
              </span>
              <span className={styles.stageNav} data-direction="next">
                <IconButton
                  icon={ArrowRight}
                  label="Next image"
                  variant="surface"
                  size="sm"
                  disabled={activeIndex === count - 1}
                  onClick={() => scrollToIndex(activeIndex + 1)}
                />
              </span>
            </>
          )}
        </div>

        {count > 1 && (
          <div className={styles.progressRow} aria-hidden="true">
            <span className={styles.progress}>
              {images.map((image, index) => (
                <span
                  key={image.src}
                  className={styles.progressSegment}
                  data-active={index === activeIndex}
                />
              ))}
            </span>
            <span className={styles.counter}>
              {activeIndex + 1} / {count}
            </span>
          </div>
        )}
        <p className="visually-hidden" aria-live="polite">
          {count > 1
            ? `Image ${activeIndex + 1} of ${count}: ${ROLE_LABELS[active?.role] ?? 'image'}`
            : ''}
        </p>

        {captions.length > 0 && (
          <div className={styles.galleryNotes} data-testid="gallery-note">
            {captions.map((caption) => (
              <p key={caption}>{caption}</p>
            ))}
          </div>
        )}
      </div>

      <ProductThumbnailNavigation
        images={images}
        activeIndex={activeIndex}
        onSelect={scrollToIndex}
        failed={failed}
      />
    </div>
  );
}
