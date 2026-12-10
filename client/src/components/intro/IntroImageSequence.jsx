import { useEffect, useRef, useState } from 'react';

import styles from './OpeningExperience.module.css';
import { SLOT_DUE_EVENT } from './useOpeningTimeline.js';

const SUPPLIED = 0;
const TEMPORARY = 1;
const SURFACE = 2;

/** The next level after `level` that this slot can actually show. */
function nextLevel(slot, level) {
  if (level < TEMPORARY && slot.fallback) return TEMPORARY;
  return SURFACE;
}

/**
 * One layered slot. The ref'd wrapper is what GSAP clips, so swapping the image inside it never
 * detaches the timeline. Fallback chain: supplied photograph → temporary existing photograph
 * (only where the slot has one) → a plain surface (never a broken-image icon).
 *
 * Slow networks: when its reveal begins, a slot whose photograph has not arrived switches to its
 * surface while still fully masked, and stays there for this run (no abrupt late swap mid-frame).
 * A photograph that arrives after the sequence started but before its reveal is decoded at once,
 * so its first painted frame is never blank.
 */
function IntroImage({ slot, index, setRef, portraitQuery }) {
  const [level, setLevel] = useState(
    slot.supplied ? SUPPLIED : slot.fallback ? TEMPORARY : SURFACE,
  );
  const sources = level === SUPPLIED ? slot.supplied : level === TEMPORARY ? slot.fallback : null;
  const fail = () => setLevel((current) => nextLevel(slot, current));
  const warm = (event) => event.currentTarget.decode?.().catch(() => undefined);

  const wrapperRef = useRef(null);
  const register = setRef(index);
  const attach = (node) => {
    wrapperRef.current = node;
    register(node);
  };

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node) return undefined;
    const onDue = () => {
      const img = node.querySelector('img');
      if (img && !(img.complete && img.naturalWidth > 0)) setLevel(SURFACE);
    };
    node.addEventListener(SLOT_DUE_EVENT, onDue);
    return () => node.removeEventListener(SLOT_DUE_EVENT, onDue);
  }, []);

  return (
    <div
      ref={attach}
      className={styles.image}
      data-slot={slot.id}
      data-source={level === SUPPLIED ? 'supplied' : level === TEMPORARY ? 'temporary' : 'tonal'}
      data-surface={slot.surface}
      style={{
        '--focal-desktop': slot.focal?.desktop,
        '--focal-mobile': slot.focal?.mobile,
        '--tone': index,
      }}
    >
      {sources && (
        <picture key={level}>
          {sources.mobile && <source media={portraitQuery} srcSet={sources.mobile} />}
          <img
            src={sources.desktop}
            alt=""
            decoding="async"
            draggable="false"
            onError={fail}
            onLoad={warm}
          />
        </picture>
      )}
    </div>
  );
}

/** Seven absolutely positioned, overlapping photographs (later slots stack above earlier). */
export default function IntroImageSequence({ images, imageRefs, portraitQuery }) {
  const setRef = (index) => (node) => {
    imageRefs.current[index] = node;
  };
  return (
    <div className={styles.images} aria-hidden="true">
      {images.map((slot, index) => (
        <IntroImage
          key={slot.id}
          slot={slot}
          index={index}
          setRef={setRef}
          portraitQuery={portraitQuery}
        />
      ))}
    </div>
  );
}
