/**
 * LOCAL MOCK DATA for the design system and search preview. Not real products, prices or
 * inventory. Uses photorealistic illustrative campaign WebPs in place of vector placeholders.
 * Money is integer paise (₹1 = 100 paise).
 */
import editorialWide from '../../assets/images/hero-slide-01-desktop.webp';
import earringsAlt from '../../assets/products/product-lumiere-earrings-worn.webp';
import earrings from '../../assets/products/product-lumiere-earrings.webp';
import necklaceAlt from '../../assets/products/product-celeste-necklace-worn.webp';
import necklace from '../../assets/products/product-celeste-necklace.webp';
import braceletAlt from '../../assets/editorial/everyday-gold.webp';
import bracelet from '../../assets/products/product-riviera-bracelet.webp';
import hoops from '../../assets/products/product-onda-hoops.webp';
import ringAlt from '../../assets/products/product-aurelia-ring-worn.webp';
import rings from '../../assets/products/product-aurelia-ring.webp';
import signet from '../../assets/products/product-solenne-ring.webp';
import verona from '../../assets/products/product-verona-rings.webp';

const collectionHeirloom = signet;
const ring = rings;

export const mockImages = {
  ring,
  ringAlt,
  necklace,
  necklaceAlt,
  earrings,
  earringsAlt,
  bracelet,
  braceletAlt,
  signet,
  hoops,
  verona,
  collectionHeirloom,
  editorialWide,
};

export const mockProducts = [
  {
    id: 'demo-ring-01',
    category: 'Rings',
    name: 'Aurelia Solitaire Ring',
    material: '18k yellow gold · 0.50 ct',
    variantNote: '3 finishes',
    href: '/products/demo-ring-01',
    price: 18500000,
    compareAtPrice: null,
    label: 'New',
    collections: ['signature', 'bridal'],
    newArrival: true,
    bestseller: true,
    images: [
      { src: ring, alt: '18k gold diamond solitaire ring resting on travertine limestone' },
      { src: ringAlt, alt: '18k gold diamond solitaire ring worn on hand against draped silk' },
    ],
    available: true,
  },
  {
    id: 'demo-necklace-01',
    category: 'Necklaces',
    name: 'Celeste Pendant Necklace',
    material: '18k rose gold · diamond',
    variantNote: '2 finishes',
    href: '/products/demo-necklace-01',
    price: 9650000,
    compareAtPrice: 11200000,
    label: 'Limited',
    collections: ['signature'],
    newArrival: true,
    bestseller: false,
    images: [
      { src: necklace, alt: 'Fine 18k gold chain necklace with a solitaire diamond pendant' },
      {
        src: necklaceAlt,
        alt: 'Delicate 18k gold solitaire diamond pendant necklace worn at the collarbone',
      },
    ],
    available: true,
  },
  {
    id: 'demo-earrings-01',
    category: 'Earrings',
    name: 'Lumière Drop Earrings',
    material: '18k white gold · pearl',
    variantNote: '2 finishes',
    href: '/products/demo-earrings-01',
    price: 6425000,
    compareAtPrice: null,
    label: null,
    collections: ['modern-heirlooms', 'signature'],
    newArrival: true,
    bestseller: true,
    images: [
      { src: earrings, alt: 'Sculptural 18k gold and diamond drop earrings on silk' },
      {
        src: earringsAlt,
        alt: 'Model profile wearing sculptural 18k gold and pavé diamond drop earrings',
      },
    ],
    available: true,
  },
  {
    id: 'demo-bracelet-01',
    category: 'Bracelets',
    name: 'Riviera Tennis Bracelet',
    material: 'Platinum · 3.20 ct total',
    variantNote: null,
    href: '/products/demo-bracelet-01',
    price: 42000000,
    compareAtPrice: null,
    label: 'Made to order',
    collections: ['signature'],
    newArrival: true,
    bestseller: false,
    images: [{ src: bracelet, alt: '18k gold and diamond tennis bracelet on travertine stone' }],
    available: false,
  },
  {
    id: 'demo-ring-02',
    category: 'Rings',
    name: 'Solenne Bezel Signet Ring',
    material: '18k champagne gold · 0.85 ct',
    variantNote: '2 finishes',
    href: '/products/demo-ring-02',
    price: 12800000,
    compareAtPrice: null,
    label: 'New',
    collections: ['modern-heirlooms'],
    newArrival: true,
    bestseller: false,
    images: [
      {
        src: signet,
        alt: '18k champagne gold bezel-set round diamond signet ring resting on draped sand silk',
      },
    ],
    available: true,
  },
  {
    id: 'demo-earrings-02',
    category: 'Earrings',
    name: 'Onda Sculpted Hoops',
    material: '18k recycled yellow gold',
    variantNote: '2 sizes',
    href: '/products/demo-earrings-02',
    price: 4850000,
    compareAtPrice: null,
    label: 'New',
    collections: ['everyday-gold'],
    newArrival: true,
    bestseller: false,
    images: [
      {
        src: hoops,
        alt: 'Pair of molten sculptural 18k yellow gold hoop earrings on warm travertine stone',
      },
    ],
    available: true,
  },
  {
    id: 'demo-ring-03',
    category: 'Rings',
    name: 'Verona Stacking Trio',
    material: '18k yellow gold · hand-twisted',
    variantNote: '3 finishes',
    href: '/products/demo-ring-03',
    price: 5400000,
    compareAtPrice: null,
    label: null,
    collections: ['everyday-gold'],
    newArrival: true,
    bestseller: false,
    images: [
      {
        src: verona,
        alt: 'Three minimalist smooth and rope-twisted 18k gold stacking rings on travertine',
      },
    ],
    available: true,
  },
];

export const mockMetals = [
  { value: 'yellow', label: 'Yellow gold', swatch: '#d8c08a' },
  { value: 'rose', label: 'Rose gold', swatch: '#d9a79a' },
  { value: 'white', label: 'White gold', swatch: '#e4e2dc' },
  { value: 'platinum', label: 'Platinum', swatch: '#c9c8c4', disabled: true },
];

export const mockSizes = ['5', '6', '7', '8', '9', '10', '11', '12'].map((value) => ({
  value,
  label: value,
  disabled: value === '11',
}));

export const mockCategories = [
  { id: 'rings', name: 'Rings', count: 48, image: ring },
  { id: 'necklaces', name: 'Necklaces', count: 36, image: necklace },
  { id: 'earrings', name: 'Earrings', count: 52, image: earrings },
  { id: 'bracelets', name: 'Bracelets', count: 24, image: bracelet },
];

export const mockCollection = {
  id: 'heirloom',
  eyebrow: 'The Heirloom Edit',
  name: 'Pieces made to be inherited',
  description: 'Hand-finished classics in 18k gold, designed for a lifetime of wear.',
  image: collectionHeirloom,
};
