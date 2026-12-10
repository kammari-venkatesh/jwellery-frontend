import { useId, useRef } from 'react';

import { heroSlides, heroVideoSources } from '../../../../config/heroCampaign.js';
import { useHeroCarousel } from '../../../../hooks/useHeroCarousel.js';
import { useHeroEntrance } from '../../../../hooks/useHeroEntrance.js';
import { useHeroPlayback } from '../../../../hooks/useHeroPlayback.js';
import { useOpeningState } from '../../../intro/openingContext.js';
import BrandIntroduction from '../BrandIntroduction/BrandIntroduction.jsx';
import HeroCarouselControls from '../HeroCarouselControls/HeroCarouselControls.jsx';
import HeroContent from '../HeroContent/HeroContent.jsx';
import HeroSlideMedia from '../HeroSlideMedia/HeroSlideMedia.jsx';
import HeroVideoControls from '../HeroVideoControls/HeroVideoControls.jsx';
import styles from '../hero.module.css';

function ActiveSlideLayer({ slide, isFirst, direction, held }) {
  const playback = useHeroPlayback(heroVideoSources(slide), { hold: held });
  return (
    <>
      <HeroSlideMedia
        slide={slide}
        role="incoming"
        isFirst={isFirst}
        isActive
        direction={direction}
        playback={playback}
      />
      {playback.canControl && (
        <HeroVideoControls
          playing={playback.playing}
          status={playback.status}
          onToggle={playback.togglePlay}
        />
      )}
    </>
  );
}

/**
 * Four-slide Tiffany-inspired cinematic hero carousel.
 * Renders only the active (and briefly outgoing) slide layers so non-adjacent campaigns never
 * download eagerly, while supporting keyboard, pointer/focus pause, swipe gestures and video-ready
 * slide sources. Also accepts a single `campaign` prop for single-slide tests.
 */
export default function CinematicHero({
  slides = heroSlides,
  campaign = null,
  introduction = true,
}) {
  const titleId = useId();
  const containerRef = useRef(null);
  const slideList = campaign ? [campaign] : slides;
  const opening = useOpeningState();
  const introEnabled = campaign ? (campaign.introduction ?? introduction) : introduction;
  // The opening overlay is this session's brand introduction: the hero's veil never repeats it.
  const entrance = useHeroEntrance({
    introduction: introEnabled && !opening.played,
    held: opening.active,
  });
  const carousel = useHeroCarousel({
    slides: slideList,
    entranceComplete: entrance.complete,
    containerRef,
  });

  const activeSlide = slideList[carousel.activeIndex];
  const outgoingSlide = carousel.previousIndex !== null ? slideList[carousel.previousIndex] : null;
  const activeVideoSources = heroVideoSources(activeSlide);
  const entranceMode = carousel.cycle > 0 && entrance.mode !== 'none' ? 'enter' : entrance.mode;

  return (
    <section
      ref={containerRef}
      className={styles.hero}
      aria-roledescription={slideList.length > 1 ? 'carousel' : undefined}
      aria-labelledby={titleId}
      data-testid="cinematic-hero"
      data-entrance={entranceMode}
      data-entrance-complete={entrance.complete}
      data-held={opening.active}
      data-opening-handover={opening.played && carousel.cycle === 0}
      data-media={activeVideoSources ? 'video' : 'poster'}
      data-theme={activeSlide.textTheme || 'dark'}
      data-active-slide={activeSlide.id}
      data-slide-index={carousel.activeIndex}
      onAnimationEnd={entrance.onAnimationEnd}
      {...carousel.handlers}
    >
      {outgoingSlide && (
        <HeroSlideMedia
          key={`media-out-${outgoingSlide.id}-${carousel.cycle}`}
          slide={outgoingSlide}
          role="outgoing"
          isActive={false}
          direction={carousel.direction}
        />
      )}
      <ActiveSlideLayer
        key={`media-in-${activeSlide.id}-${carousel.cycle}`}
        slide={activeSlide}
        isFirst={carousel.activeIndex === 0 && carousel.cycle === 0}
        direction={carousel.direction}
        held={opening.mediaHeld ?? opening.active}
      />

      <HeroContent
        slide={activeSlide}
        outgoingSlide={outgoingSlide}
        cycle={carousel.cycle}
        titleId={titleId}
      />

      <HeroCarouselControls
        activeIndex={carousel.activeIndex}
        total={carousel.total}
        duration={activeSlide.duration ?? 6500}
        cycle={carousel.cycle}
        autoplaying={carousel.autoplaying}
        userPaused={carousel.userPaused}
        onPrev={() => carousel.prev()}
        onNext={() => carousel.next()}
        onTogglePause={carousel.togglePause}
      />

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {carousel.announcement}
      </p>

      {entrance.introVisible && <BrandIntroduction />}
    </section>
  );
}
