/**
 * Homepage Phase 07 configuration — Brand Story & Craftsmanship ("Behind the Beauty").
 *
 * Temporary asset note: Dedicated jeweller workbench & hand-finishing photography awaits
 * image-generation capacity recovery (HTTP 503 UNAVAILABLE). Uses an authorized illustrative
 * close-up WebP in src/assets/brand/ without implying documentary proof of manufacturing.
 */
import brandStoryImage from '../assets/brand/brand-story-temporary-detail.webp';

export const homepageBrandStoryConfig = Object.freeze({
  id: 'brand-story',
  eyebrow: 'Behind the Beauty',
  heading: 'Beauty in Every Detail.',
  supporting: 'An appreciation for the little things that make jewellery extraordinary.',
  action: Object.freeze({
    label: 'Discover Our Story',
    to: '/story',
  }),
  media: Object.freeze({
    src: brandStoryImage,
    alt: 'Close-up of a hand wearing a solitaire gold and diamond ring over softly draped ivory silk (illustrative campaign imagery)',
    width: 756,
    height: 1008,
    isTemporaryAsset: true,
  }),
});
