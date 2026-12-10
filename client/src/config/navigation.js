/**
 * Storefront navigation content. Categories, collections and links resolve to honest preview
 * pages until the corresponding catalogue phases ship.
 *
 * Editorial feature imagery uses 4:5 photorealistic WebP assets in src/assets/editorial.
 */
import bracelets from '../assets/editorial/bracelets.webp';
import earrings from '../assets/editorial/earrings.webp';
import everydayGold from '../assets/editorial/everyday-gold.webp';
import heirlooms from '../assets/editorial/heirlooms.webp';
import necklaces from '../assets/editorial/necklaces.webp';
import rings from '../assets/editorial/rings.webp';
import signature from '../assets/editorial/signature.webp';

export const editorialImages = {
  bracelets,
  earrings,
  everydayGold,
  heirlooms,
  necklaces,
  rings,
  signature,
};

const features = {
  signature: {
    id: 'signature',
    eyebrow: 'Collection',
    title: 'Signature Collection',
    to: '/collections/signature',
    image: signature,
    alt: 'Close-up of an 18k champagne-gold solitaire diamond ring on draped ivory silk',
  },
  heirlooms: {
    id: 'heirlooms',
    eyebrow: 'Collection',
    title: 'Modern Heirlooms',
    to: '/collections/modern-heirlooms',
    image: heirlooms,
    alt: '18k gold bezel-set diamond signet ring beside a natural pearl strand on sand silk',
  },
  everydayGold: {
    id: 'everyday-gold',
    eyebrow: 'Collection',
    title: 'Everyday Gold',
    to: '/collections/everyday-gold',
    image: everydayGold,
    alt: 'Sculptural 18k gold hoops, fine box chain and stacking rings on travertine',
  },
};

function categoryFeature(id, title, image, alt) {
  return { id, eyebrow: 'Explore', title, to: `/shop/${id}`, image, alt };
}

const discover = [
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Signature Collection', to: '/collections/signature' },
  { label: 'Modern Heirlooms', to: '/collections/modern-heirlooms' },
];

function styles(base, label, names) {
  return [
    { label: `All ${label}`, to: `/shop/${base}` },
    ...names.map((name) => ({
      label: `${name} ${label}`,
      to: `/shop/${base}/${name.toLowerCase().replaceAll(' ', '-')}`,
    })),
  ];
}

/**
 * Primary categories, in display order. Items with `menu` open an editorial mega menu
 * (desktop) or an expandable group (mobile drawer); the others are plain links.
 */
export const primaryNavigation = [
  { id: 'new-arrivals', label: 'New Arrivals', to: '/new-arrivals' },
  {
    id: 'rings',
    label: 'Rings',
    to: '/shop/rings',
    menu: {
      intro: 'Solitaires, stacking bands and sculptural statements in gold and platinum.',
      groups: [
        {
          heading: 'Shop by style',
          links: styles('rings', 'Rings', ['Solitaire', 'Stackable', 'Statement', 'Everyday']),
        },
        { heading: 'Discover', links: discover },
      ],
      features: [
        categoryFeature(
          'rings',
          'The Ring Edit',
          rings,
          'Two 18k gold rings resting on warm travertine limestone',
        ),
        features.signature,
      ],
    },
  },
  {
    id: 'earrings',
    label: 'Earrings',
    to: '/shop/earrings',
    menu: {
      intro: 'Studs, hoops and drops, from everyday light to evening.',
      groups: [
        {
          heading: 'Shop by style',
          links: styles('earrings', 'Earrings', ['Stud', 'Hoop', 'Drop', 'Everyday']),
        },
        { heading: 'Discover', links: discover },
      ],
      features: [
        categoryFeature(
          'earrings',
          'Drops of Light',
          earrings,
          'Sculptural 18k gold and diamond drop earrings on champagne silk',
        ),
        features.everydayGold,
      ],
    },
  },
  {
    id: 'necklaces',
    label: 'Necklaces',
    to: '/shop/necklaces',
    menu: {
      intro: 'Pendants and fine chains, made to layer or to stand alone.',
      groups: [
        {
          heading: 'Shop by style',
          links: styles('necklaces', 'Necklaces', ['Pendant', 'Chain', 'Layering', 'Statement']),
        },
        { heading: 'Discover', links: discover },
      ],
      features: [
        categoryFeature(
          'necklaces',
          'The Pendant Edit',
          necklaces,
          'Fine 18k gold chain necklace with a solitaire diamond pendant on alabaster',
        ),
        features.signature,
      ],
    },
  },
  {
    id: 'bracelets',
    label: 'Bracelets',
    to: '/shop/bracelets',
    menu: {
      intro: 'Tennis bracelets, bangles and fine chains for the wrist.',
      groups: [
        {
          heading: 'Shop by style',
          links: styles('bracelets', 'Bracelets', ['Tennis', 'Bangle', 'Chain', 'Everyday']),
        },
        { heading: 'Discover', links: discover },
      ],
      features: [
        categoryFeature(
          'bracelets',
          'Wrist Stories',
          bracelets,
          '18k gold and brilliant-cut diamond tennis bracelet on travertine stone',
        ),
        features.heirlooms,
      ],
    },
  },
  {
    id: 'collections',
    label: 'Collections',
    to: '/collections',
    menu: {
      intro: 'Considered edits, each with its own story and point of view.',
      groups: [
        {
          heading: 'Collections',
          links: [
            { label: 'All Collections', to: '/collections' },
            { label: 'Signature Collection', to: '/collections/signature' },
            { label: 'Modern Heirlooms', to: '/collections/modern-heirlooms' },
            { label: 'Everyday Gold', to: '/collections/everyday-gold' },
          ],
        },
        {
          heading: 'Discover',
          links: [
            { label: 'New Arrivals', to: '/new-arrivals' },
            { label: 'Gifting', to: '/gifting' },
          ],
        },
      ],
      features: [features.signature, features.heirlooms],
    },
  },
  { id: 'gifting', label: 'Gifting', to: '/gifting' },
];

/** Utility destinations. Counts appear only when a real count exists (later phases). */
export const utilityNavigation = [
  {
    id: 'account',
    label: 'Account',
    to: '/account',
    preview: 'Customer accounts and sign-in are not available yet.',
  },
  {
    id: 'wishlist',
    label: 'Wishlist',
    to: '/wishlist',
    preview: 'Saving pieces to a wishlist will be available in a later release.',
  },
  {
    id: 'bag',
    label: 'Bag',
    to: '/bag',
    preview: 'The shopping bag will be available in a later release.',
  },
];

export const searchSuggestions = [
  'Gold rings',
  'Everyday earrings',
  'Signature collection',
  'Necklaces',
];

/** Every configured destination with a readable label, for PreviewPage titles and search. */
export function listDestinations() {
  const seen = new Map();
  const add = (label, to) => {
    if (!seen.has(to)) seen.set(to, label);
  };
  for (const item of primaryNavigation) {
    add(item.label, item.to);
    for (const group of item.menu?.groups ?? []) {
      for (const link of group.links) add(link.label, link.to);
    }
    for (const feature of item.menu?.features ?? []) add(feature.title, feature.to);
  }
  for (const item of utilityNavigation) add(item.label, item.to);
  return [...seen].map(([to, label]) => ({ to, label }));
}

export function findDestination(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return listDestinations().find((d) => d.to === path) ?? null;
}

export function findUtility(pathname) {
  return utilityNavigation.find((u) => u.to === pathname.replace(/\/+$/, '')) ?? null;
}
