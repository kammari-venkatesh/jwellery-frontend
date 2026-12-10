import videoDesktopPoster from '../assets/images/hero-campaign-video-desktop-poster.webp';
import videoMobilePoster from '../assets/images/hero-campaign-video-mobile-poster.webp';
import slide02Desktop from '../assets/images/hero-slide-02-desktop.webp';
import slide02Mobile from '../assets/images/hero-slide-02-mobile.webp';
import slide03Desktop from '../assets/images/hero-slide-03-desktop.webp';
import slide03Mobile from '../assets/images/hero-slide-03-mobile.webp';
import slide04Desktop from '../assets/images/hero-slide-04-desktop.webp';
import slide04Mobile from '../assets/images/hero-slide-04-mobile.webp';

/**
 * Signature campaign film, served from Cloudinary. The same 17s cut as the former local files
 * (seconds 3–20 of the source, frame-matched): `so_3.0,eo_20.0` trims it; the portrait version
 * adds a 9:16 centre crop at 540 × 960. Posters stay local (they are the cut's first frame).
 */
const HERO_FILM = {
  base: 'https://res.cloudinary.com/l3pmzxtd/video/upload',
  file: 'v1796920495/vidssave.com_Tiffany_Co._Blue_Book_2025__Sea_of_Wonder_720P.mp4',
  cut: 'so_3.0,eo_20.0',
  portrait: 'c_fill,g_center,w_540,h_960',
};
const videoDesktop = `${HERO_FILM.base}/${HERO_FILM.cut}/${HERO_FILM.file}`;
const videoMobile = `${HERO_FILM.base}/${HERO_FILM.cut},${HERO_FILM.portrait}/${HERO_FILM.file}`;

/**
 * The composition switches to portrait assets below 768px and on portrait tablets.
 * Shared by CSS (duplicated literally in hero.module.css), <picture> and source selection.
 */
export const HERO_PORTRAIT_QUERY =
  '(max-width: 767px), (max-width: 1023px) and (orientation: portrait)';

/**
 * Four-slide homepage editorial carousel configuration.
 * All campaign imagery is illustrative photorealistic campaign content (not verified inventory).
 * Each slide supports `media.type: 'image' | 'video'` and independent alignment/timing.
 */
export const heroCampaigns = Object.freeze([
  {
    id: 'signature',
    eyebrow: 'The Signature Collection',
    headline: ['Elegance', 'Beyond Time.'],
    supporting: 'Thoughtfully crafted. Timelessly yours.',
    cta: { label: 'Explore the Collection', to: '/collections/signature' },
    align: 'left',
    textTheme: 'light',
    duration: 17000,
    media: {
      type: 'video',
      poster: {
        desktop: videoDesktopPoster,
        mobile: videoMobilePoster,
        width: 1280,
        height: 720,
      },
      video: {
        desktop: { mp4: videoDesktop },
        mobile: { mp4: videoMobile },
      },
      focal: { desktop: '50% 42%', mobile: '50% 34%' },
      backdropFit: 'cover',
      scrim: 0.68,
    },
  },
  {
    id: 'everyday-gold',
    eyebrow: 'Everyday Gold',
    headline: ['Made to', 'Be Worn.'],
    supporting: 'Sculptural 18k gold designed for every day.',
    cta: { label: 'Discover Everyday Gold', to: '/collections/everyday-gold' },
    align: 'left',
    textTheme: 'dark',
    duration: 6500,
    media: {
      type: 'image',
      poster: { desktop: slide02Desktop, mobile: slide02Mobile, width: 1344, height: 756 },
      video: null,
      focal: { desktop: '68% 12%', mobile: '50% 28%' },
      backdropFit: 'cover',
      scrim: 0.22,
    },
  },
  {
    id: 'modern-heirlooms',
    eyebrow: 'Fine Jewellery',
    headline: ['Modern', 'Heirlooms.'],
    supporting: 'Lustrous pearls and enduring silhouettes in 18k gold.',
    cta: { label: 'Explore Fine Jewellery', to: '/collections/modern-heirlooms' },
    align: 'left',
    textTheme: 'dark',
    duration: 6500,
    media: {
      type: 'image',
      poster: { desktop: slide03Desktop, mobile: slide03Mobile, width: 896, height: 1152 },
      video: null,
      focal: { desktop: '50% 50%', mobile: '50% 46%' },
      backdropFit: 'editorial-right',
      scrim: 0,
    },
  },
  {
    id: 'gifting',
    eyebrow: 'The Art of Gifting',
    headline: ['Something', 'to Remember.'],
    supporting: 'Timeless pieces chosen to mark every milestone.',
    cta: { label: 'Discover Gifting', to: '/gifting' },
    align: 'left',
    textTheme: 'dark',
    duration: 6500,
    media: {
      type: 'image',
      poster: { desktop: slide04Desktop, mobile: slide04Mobile, width: 896, height: 1152 },
      video: null,
      focal: { desktop: '50% 50%', mobile: '50% 48%' },
      backdropFit: 'editorial-right',
      scrim: 0,
    },
  },
]);

/**
 * What the homepage hero shows: the signature campaign film alone (no carousel). The other
 * campaigns stay defined above; pass them as `slides` to CinematicHero to bring the carousel back.
 */
export const heroSlides = Object.freeze([heroCampaigns[0]]);

/** Primary campaign alias for backwards compatibility with single-campaign consumers. */
export const heroCampaign = Object.freeze({
  ...heroCampaigns[0],
  introduction: true,
});

/**
 * Video sources for a slide. DEVELOPMENT ONLY: `?hero-media=test|broken|none` swaps in the
 * synthetic Playwright test clip (served by the test's route handler from tests/fixtures/media),
 * a failing source, or no video. `import.meta.env.DEV` is false in production builds, so this
 * branch — and the test paths — are removed from the shipped bundle.
 */
export function heroVideoSources(campaign = heroCampaign) {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const mode = new URLSearchParams(window.location.search).get('hero-media');
    if (mode === 'test') {
      return {
        desktop: { webm: '/__hero-test-media/hero-test-desktop.webm' },
        mobile: { webm: '/__hero-test-media/hero-test-mobile.webm' },
      };
    }
    if (mode === 'broken') {
      return {
        desktop: { webm: '/__hero-test-media/missing.webm' },
        mobile: { webm: '/__hero-test-media/missing.webm' },
      };
    }
    if (mode === 'none') return null;
  }
  return campaign.media?.video ?? null;
}
