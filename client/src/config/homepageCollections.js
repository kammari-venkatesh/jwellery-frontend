/**
 * Homepage Phase 06 configuration — Featured Collections ("The Signature Edits").
 * Uses authorized 3:4 portrait editorial WebPs in src/assets/collections/.
 */
import everydayGoldImage from '../assets/collections/collection-everyday-gold.webp';
import modernHeirloomsImage from '../assets/collections/collection-modern-heirlooms.webp';

export const featuredCollectionsConfig = Object.freeze({
  id: 'featured-collections',
  eyebrow: 'The Signature Edits',
  heading: 'Collections with Character.',
  supporting: 'Distinct expressions. Timeless elegance.',
  collections: Object.freeze([
    {
      id: 'everyday-gold',
      name: 'Everyday Gold',
      description: 'Effortless gold-tone silhouettes shaped for daily warmth and subtle movement.',
      ctaLabel: 'Discover Collection',
      to: '/collections/everyday-gold',
      image: everydayGoldImage,
      alt: 'Contemporary model wearing sculpted gold-tone drop earrings, pendant necklace and crystal ring in warm natural studio light',
      width: 756,
      height: 1008,
    },
    {
      id: 'modern-heirlooms',
      name: 'Modern Heirlooms',
      description:
        'Simulated pearls and crystal accents set in enduring architectural proportions.',
      ctaLabel: 'Discover Collection',
      to: '/collections/modern-heirlooms',
      image: modernHeirloomsImage,
      alt: 'Champagne-tone bezel signet ring resting beside a simulated pearl strand on sand silk',
      width: 756,
      height: 1008,
    },
  ]),
});
