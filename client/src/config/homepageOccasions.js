/**
 * Homepage Phase 06 configuration — Shop by Occasion.
 * Uses distinct 3:4 portrait editorial photographs in src/assets/occasions/.
 */
import celebrationsImage from '../assets/occasions/occasion-celebrations.webp';
import everydayImage from '../assets/occasions/occasion-everyday.webp';
import weddingImage from '../assets/occasions/occasion-wedding.webp';

export const shopByOccasionConfig = Object.freeze({
  id: 'shop-by-occasion',
  eyebrow: 'Every Moment Matters',
  heading: 'For Every Occasion.',
  occasions: Object.freeze([
    {
      id: 'wedding',
      name: 'Wedding',
      to: '/occasions/wedding',
      image: weddingImage,
      alt: 'Close-up editorial hand wearing a luminous gold-tone crystal solitaire ring against billowing ivory silk',
      width: 720,
      height: 960,
    },
    {
      id: 'everyday',
      name: 'Everyday',
      to: '/occasions/everyday',
      image: everydayImage,
      alt: 'Portrait of a woman in draped ivory silk wearing a fine crystal chain necklace, drop earrings and solitaire ring',
      width: 720,
      height: 960,
    },
    {
      id: 'celebrations',
      name: 'Celebrations',
      to: '/occasions/celebrations',
      image: celebrationsImage,
      alt: 'Sculptural gold-tone and faceted crystal drop earrings bathed in warm evening light over champagne silk',
      width: 720,
      height: 960,
    },
  ]),
});
