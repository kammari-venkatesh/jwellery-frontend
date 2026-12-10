/**
 * Homepage Phase 07 configuration — Lifestyle & Social Gallery ("The Art of Wearing.").
 *
 * Brand editorial campaign imagery only (no social media handles, follower counts, or UGC claims).
 * Supports 4 to 6 configurable portrait items in src/assets/lifestyle/.
 */
import braceletEditImage from '../assets/lifestyle/lifestyle-bracelet-edit.webp';
import earringEditImage from '../assets/lifestyle/lifestyle-earring-edit.webp';
import layeringEditImage from '../assets/lifestyle/lifestyle-layering-edit.webp';
import ringEditImage from '../assets/lifestyle/lifestyle-ring-edit.webp';

export const homepageLifestyleConfig = Object.freeze({
  id: 'lifestyle-gallery',
  eyebrow: 'A Little Everyday Inspiration',
  heading: 'The Art of Wearing.',
  supporting: 'Make every moment your own.',
  action: Object.freeze({
    label: 'Explore the Edit',
    to: '/lookbook',
  }),
  items: Object.freeze([
    {
      id: 'ring-edit',
      categoryLabel: 'Rings',
      caption: 'The Ring Edit',
      to: '/shop/rings',
      image: ringEditImage,
      alt: '18k gold diamond solitaire and sculptural sculpted band resting side by side on sunlit travertine stone',
      width: 756,
      height: 1008,
      isTemporaryAsset: true,
    },
    {
      id: 'earring-edit',
      categoryLabel: 'Earrings',
      caption: 'The Earring Edit',
      to: '/shop/earrings',
      image: earringEditImage,
      alt: 'Editorial portrait highlighting sculpted 18k gold and diamond link drop earrings in soft studio light',
      width: 756,
      height: 1008,
      isTemporaryAsset: true,
    },
    {
      id: 'layering-edit',
      categoryLabel: 'Necklaces',
      caption: 'The Layering Edit',
      to: '/shop/necklaces',
      image: layeringEditImage,
      alt: 'Delicate gold chain and solitaire pendant draped across warm natural linen and stone',
      width: 756,
      height: 1008,
      isTemporaryAsset: true,
    },
    {
      id: 'bracelet-edit',
      categoryLabel: 'Bracelets',
      caption: 'The Bracelet Edit',
      to: '/shop/bracelets',
      image: braceletEditImage,
      alt: 'Articulated 18k gold diamond tennis bracelet catching warm afternoon shadows on travertine',
      width: 756,
      height: 1008,
      isTemporaryAsset: true,
    },
  ]),
});
