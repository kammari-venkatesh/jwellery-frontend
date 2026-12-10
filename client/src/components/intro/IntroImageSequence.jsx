import { useState } from 'react';

import styles from './OpeningExperience.module.css';

/**
 * One layered slot. The ref'd wrapper is what GSAP clips, so swapping the image inside it on a
 * load error never detaches the timeline. Fallback chain: supplied photograph → temporary
 * existing photograph → a quiet tonal panel (never a broken-image icon).
 */
function IntroImage({ slot, index, setRef, portraitQuery }) {
  const [level, setLevel] = useState(slot.supplied ? 0 : 1);
  const sources = level === 0 ? slot.supplied : level === 1 ? slot.fallback : null;
  const fail = () => setLevel((current) => (current === 0 ? 1 : 2));

  return (
    <div
      ref={setRef(index)}
      className={styles.image}
      data-slot={slot.id}
      data-source={level === 0 ? 'supplied' : level === 1 ? 'temporary' : 'tonal'}
      style={{
        '--focal-desktop': slot.focal?.desktop,
        '--focal-mobile': slot.focal?.mobile,
        '--tone': index,
      }}
    >
      {sources && (
        <picture key={level}>
          {sources.mobile && <source media={portraitQuery} srcSet={sources.mobile} />}
          <img src={sources.desktop} alt="" decoding="async" draggable="false" onError={fail} />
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
