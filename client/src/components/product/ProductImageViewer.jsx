import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImageOff, ZoomIn, ZoomOut } from 'lucide-react';

import { OverlayLayer } from '../overlays';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';

import styles from './product.module.css';

const SWIPE_DISTANCE = 48;
/** Zoom is offered only when the photograph has meaningfully more pixels than shown. */
const MIN_ZOOM_GAIN = 1.2;

/**
 * Fullscreen image viewer on the shared OverlayLayer (focus trap and restore, Escape, inert page,
 * scroll lock). Arrow keys and swipes change images; zoom shows the photograph at its true pixel
 * size and never beyond (no upscaling), with native scrolling to pan.
 */
export default function ProductImageViewer({ open, images, startIndex = 0, productName, onClose }) {
  return (
    <OverlayLayer
      open={open}
      onClose={onClose}
      title={productName}
      placement="fullscreen"
      className={styles.viewerPanel}
      testId="image-viewer"
    >
      {open && <ViewerBody key={startIndex} images={images} startIndex={startIndex} />}
    </OverlayLayer>
  );
}

function ViewerBody({ images, startIndex }) {
  const [index, setIndex] = useState(startIndex);
  const [zoomed, setZoomed] = useState(false);
  const [zoomGain, setZoomGain] = useState(1);
  const [failed, setFailed] = useState(false);
  const imageRef = useRef(null);
  const scrollerRef = useRef(null);
  const pointerRef = useRef(null);
  const count = images.length;
  const image = images[index];

  const go = useCallback(
    (next) => {
      if (next < 0 || next >= count) return;
      setIndex(next);
      setZoomed(false);
      setFailed(false);
    },
    [count],
  );

  const measure = useCallback(() => {
    const img = imageRef.current;
    if (!img || !img.naturalWidth) return;
    const shown = img.getBoundingClientRect().width;
    setZoomGain(shown > 0 ? img.naturalWidth / shown : 1);
  }, []);

  // A cached photograph may finish loading before React attaches onLoad.
  useLayoutEffect(() => {
    if (imageRef.current?.complete) measure();
  }, [index, measure]);

  useLayoutEffect(() => {
    if (zoomed) return undefined;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, zoomed]);

  const canZoom = !failed && zoomGain >= MIN_ZOOM_GAIN;

  const toggleZoom = (event) => {
    if (!canZoom && !zoomed) return;
    const scroller = scrollerRef.current;
    const img = imageRef.current;
    if (zoomed) {
      setZoomed(false);
      return;
    }
    // Keep the point that was clicked (or the centre) under the pointer after zooming.
    const rect = img?.getBoundingClientRect();
    const ratioX = rect && event?.clientX ? (event.clientX - rect.left) / rect.width : 0.5;
    const ratioY = rect && event?.clientY ? (event.clientY - rect.top) / rect.height : 0.5;
    setZoomed(true);
    requestAnimationFrame(() => {
      if (!scroller || !img) return;
      scroller.scrollLeft = img.naturalWidth * ratioX - scroller.clientWidth / 2;
      scroller.scrollTop = img.naturalHeight * ratioY - scroller.clientHeight / 2;
    });
  };

  // Arrow keys work wherever focus is inside the viewer (close button included).
  useEffect(() => {
    const onKeyDown = (event) => {
      if (zoomed || event.defaultPrevented) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [go, index, zoomed]);

  const onPointerDown = (event) => {
    if (zoomed || event.pointerType === 'mouse') return;
    pointerRef.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event) => {
    const start = pointerRef.current;
    pointerRef.current = null;
    if (!start || zoomed) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div className={styles.viewer}>
      <div
        ref={scrollerRef}
        className={styles.viewerStage}
        data-zoomed={zoomed}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerRef.current = null;
        }}
        data-testid="viewer-stage"
      >
        {failed ? (
          <div className={styles.imageFallback} role="img" aria-label={image.alt}>
            <Icon icon={ImageOff} size={28} />
            <span>Image unavailable</span>
          </div>
        ) : (
          <img
            key={image.src}
            ref={imageRef}
            className={styles.viewerImage}
            src={image.src}
            alt={image.alt}
            draggable="false"
            data-zoomed={zoomed}
            onLoad={measure}
            onError={() => setFailed(true)}
            onClick={canZoom || zoomed ? toggleZoom : undefined}
          />
        )}
      </div>

      <div className={styles.viewerControls}>
        <IconButton
          icon={ArrowLeft}
          label="Previous image"
          variant="outline"
          disabled={index === 0 || count < 2}
          onClick={() => go(index - 1)}
        />
        <p className={styles.viewerCounter} aria-live="polite">
          Image {index + 1} of {count}
        </p>
        <IconButton
          icon={ArrowRight}
          label="Next image"
          variant="outline"
          disabled={index === count - 1 || count < 2}
          onClick={() => go(index + 1)}
        />
        {canZoom || zoomed ? (
          <Button
            variant="text"
            size="sm"
            iconStart={zoomed ? ZoomOut : ZoomIn}
            aria-pressed={zoomed}
            onClick={() => toggleZoom()}
            className={styles.viewerZoom}
          >
            {zoomed ? 'Fit to screen' : 'Zoom to full resolution'}
          </Button>
        ) : (
          !failed && <p className={styles.viewerNote}>Shown at full photograph resolution</p>
        )}
      </div>
    </div>
  );
}
