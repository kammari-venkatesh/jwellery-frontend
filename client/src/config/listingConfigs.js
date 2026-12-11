/**
 * Editorial header, breadcrumbs, subcategory tabs, and optional campaign media
 * for every Phase 09 product discovery route (`/shop`, `/shop/:category`,
 * `/collections/:slug`, `/occasions/:slug`, `/gifting/:slug`, `/new-arrivals`,
 * `/bestsellers`, and `/search`).
 */
import bestsellersCampaign from '../assets/campaigns/bestsellers-campaign.webp';
import braceletsCampaign from '../assets/categories/category-bracelets.webp';
import earringsCampaign from '../assets/categories/category-earrings.webp';
import necklacesCampaign from '../assets/categories/category-necklaces.webp';
import ringsCampaign from '../assets/categories/category-rings.webp';
import everydayGoldCampaign from '../assets/collections/collection-everyday-gold.webp';
import heirloomsCampaign from '../assets/collections/collection-modern-heirlooms.webp';
import giftingCampaign from '../assets/gifting/gifting-temporary-campaign.webp';
import heroSlideCampaign from '../assets/images/hero-slide-01-desktop.webp';
import celebrationsCampaign from '../assets/occasions/occasion-celebrations.webp';
import everydayCampaign from '../assets/occasions/occasion-everyday.webp';
import weddingCampaign from '../assets/occasions/occasion-wedding.webp';

export const CATEGORY_SUBCATEGORIES = Object.freeze({
  rings: Object.freeze([
    { slug: 'all', label: 'All Rings', to: '/shop/rings' },
    { slug: 'solitaire', label: 'Solitaire Rings', to: '/shop/rings/solitaire' },
    { slug: 'bands', label: 'Bands', to: '/shop/rings/bands' },
    { slug: 'stackable', label: 'Stackable Rings', to: '/shop/rings/stackable' },
    { slug: 'statement', label: 'Statement Rings', to: '/shop/rings/statement' },
    { slug: 'everyday', label: 'Everyday Rings', to: '/shop/rings/everyday' },
  ]),
  earrings: Object.freeze([
    { slug: 'all', label: 'All Earrings', to: '/shop/earrings' },
    { slug: 'stud', label: 'Stud Earrings', to: '/shop/earrings/stud' },
    { slug: 'hoop', label: 'Hoop Earrings', to: '/shop/earrings/hoop' },
    { slug: 'drop', label: 'Drop Earrings', to: '/shop/earrings/drop' },
    { slug: 'everyday', label: 'Everyday Earrings', to: '/shop/earrings/everyday' },
  ]),
  necklaces: Object.freeze([
    { slug: 'all', label: 'All Necklaces', to: '/shop/necklaces' },
    { slug: 'pendant', label: 'Pendant Necklaces', to: '/shop/necklaces/pendant' },
    { slug: 'chain', label: 'Chain Necklaces', to: '/shop/necklaces/chain' },
    { slug: 'layering', label: 'Layering Necklaces', to: '/shop/necklaces/layering' },
    { slug: 'statement', label: 'Statement Necklaces', to: '/shop/necklaces/statement' },
  ]),
  bracelets: Object.freeze([
    { slug: 'all', label: 'All Bracelets', to: '/shop/bracelets' },
    { slug: 'tennis', label: 'Tennis Bracelets', to: '/shop/bracelets/tennis' },
    { slug: 'bangle', label: 'Bangle Bracelets', to: '/shop/bracelets/bangle' },
    { slug: 'chain', label: 'Chain Bracelets', to: '/shop/bracelets/chain' },
    { slug: 'everyday', label: 'Everyday Bracelets', to: '/shop/bracelets/everyday' },
  ]),
});

const CATEGORY_INTROS = {
  all: {
    eyebrow: 'The Complete Collection',
    heading: 'All Jewellery.',
    description:
      'Sculptural and everyday artificial jewellery composed in balanced proportions and warm finishes.',
    media: {
      src: heroSlideCampaign,
      alt: 'Close-up solitaire-style gold-tone and crystal piece over draped ivory silk',
    },
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'All Jewellery' }],
  },
  rings: {
    eyebrow: 'The Ring Collection',
    heading: 'Timeless Rings.',
    description:
      'Solitaires, stacking bands and sculptural silhouettes designed to mark every chapter.',
    media: {
      src: ringsCampaign,
      alt: 'Two gold-tone solitaire and contoured rings arranged on warm travertine stone',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'All Jewellery', to: '/shop' },
      { label: 'Rings' },
    ],
  },
  earrings: {
    eyebrow: 'The Earring Collection',
    heading: 'Luminous Earrings.',
    description: 'Sculptural hoops, understated studs and fluid drops crafted for movement.',
    media: {
      src: earringsCampaign,
      alt: 'Sculptural champagne-tone earrings resting on warm draped silk',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'All Jewellery', to: '/shop' },
      { label: 'Earrings' },
    ],
  },
  necklaces: {
    eyebrow: 'The Necklace Collection',
    heading: 'Sculpted Necklaces.',
    description:
      'Delicate chains, crystal pendants and luminous strands sized to layer effortlessly.',
    media: {
      src: necklacesCampaign,
      alt: 'Delicate gold-tone crystal pendant arranged over neutral travertine',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'All Jewellery', to: '/shop' },
      { label: 'Necklaces' },
    ],
  },
  bracelets: {
    eyebrow: 'The Bracelet Collection',
    heading: 'Sculpted Bracelets.',
    description: 'Articulated tennis lines, oval bangles and supple chains shaped for comfort.',
    media: {
      src: braceletsCampaign,
      alt: 'Gold-tone crystal tennis bracelet and sculptural wristwear on limestone',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'All Jewellery', to: '/shop' },
      { label: 'Bracelets' },
    ],
  },
};

const COLLECTION_INTROS = {
  all: {
    eyebrow: 'The Signature Edits',
    heading: 'All Collections.',
    description: 'Explore every curated edit from quiet daily silhouettes to modern heirlooms.',
    media: {
      src: bestsellersCampaign,
      alt: 'Model wearing signature gold-tone and crystal pieces',
    },
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Collections' }],
  },
  signature: {
    eyebrow: 'Collection Edit',
    heading: 'Signature Collection.',
    description: 'Architectural silhouettes and faceted crystal lines composed with restraint.',
    media: { src: bestsellersCampaign, alt: 'Signature gold-tone and crystal jewellery portrait' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Collections', to: '/collections' },
      { label: 'Signature Collection' },
    ],
  },
  'everyday-gold': {
    eyebrow: 'Collection Edit',
    heading: 'Everyday Gold.',
    description: 'Effortless warm-toned metals and fluid staples proportioned for daily life.',
    media: {
      src: everydayGoldCampaign,
      alt: 'Contemporary gold-tone earrings and minimal necklace',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Collections', to: '/collections' },
      { label: 'Everyday Gold' },
    ],
  },
  'modern-heirlooms': {
    eyebrow: 'Modern Heirlooms',
    heading: 'Modern Heirlooms.',
    description:
      'Simulated pearls and crystal accents held in architectural settings designed for longevity.',
    media: { src: heirloomsCampaign, alt: 'Bezel signet ring beside a simulated pearl strand' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Collections', to: '/collections' },
      { label: 'Modern Heirlooms' },
    ],
  },
  bridal: {
    eyebrow: 'Bridal Jewellery',
    heading: 'Vows in Light.',
    description:
      'Classic solitaires, contoured bands and luminous silhouettes for ceremonies and celebrations.',
    media: { src: weddingCampaign, alt: 'Gold-tone crystal ring worn against ivory silk' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Collections', to: '/collections' },
      { label: 'Bridal Jewellery' },
    ],
  },
};

const OCCASION_INTROS = {
  wedding: {
    eyebrow: 'Every Moment Matters',
    heading: 'Wedding Jewellery.',
    description:
      'Luminous solitaires, matched bands and ceremonial drops for milestone celebrations.',
    media: { src: weddingCampaign, alt: 'Gold-tone crystal ring worn over bridal silk' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Shop by Occasion', to: '/shop' },
      { label: 'Wedding Jewellery' },
    ],
  },
  everyday: {
    eyebrow: 'Every Moment Matters',
    heading: 'Everyday Jewellery.',
    description:
      'Featherweight hoops, stacking bands and chains crafted for quiet daily confidence.',
    media: { src: everydayCampaign, alt: 'Minimal everyday gold-tone necklace and drop earrings' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Shop by Occasion', to: '/shop' },
      { label: 'Everyday Jewellery' },
    ],
  },
  celebrations: {
    eyebrow: 'Every Moment Matters',
    heading: 'Celebrations Jewellery.',
    description:
      'Evening earrings, crystal collars and heirloom-inspired accents for memorable gatherings.',
    media: {
      src: celebrationsCampaign,
      alt: 'Evening drop earrings photographed on champagne silk',
    },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'Shop by Occasion', to: '/shop' },
      { label: 'Celebrations' },
    ],
  },
};

const GIFTING_INTROS = {
  all: {
    eyebrow: 'The Art of Gifting',
    heading: 'Beautifully Given.',
    description:
      'Curated jewellery selections chosen for milestone birthdays, anniversaries and keepsakes.',
    media: { src: giftingCampaign, alt: 'Gold-tone crystal ring on stone beside draped silk' },
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'The Art of Gifting' }],
  },
  'for-her': {
    eyebrow: 'The Art of Gifting',
    heading: 'Gifts for Her.',
    description: 'Delicate pendants, sculptural hoops and warm gold-tone essentials.',
    media: { src: giftingCampaign, alt: 'Gold-tone crystal piece resting on warm limestone' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'The Art of Gifting', to: '/gifting' },
      { label: 'Gifts for Her' },
    ],
  },
  anniversary: {
    eyebrow: 'The Art of Gifting',
    heading: 'Anniversary Gifts.',
    description: 'Crystal line bracelets, bezel signets and signature solitaires.',
    media: { src: giftingCampaign, alt: 'Crystal ring composed with ivory silk folds' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'The Art of Gifting', to: '/gifting' },
      { label: 'Anniversary Gifts' },
    ],
  },
  birthday: {
    eyebrow: 'The Art of Gifting',
    heading: 'Birthday Gifts.',
    description: 'Thoughtful stacking trios, chains and everyday keepsakes.',
    media: { src: giftingCampaign, alt: 'Illuminated solitaire ring in warm studio daylight' },
    breadcrumbs: [
      { label: 'Home', to: '/' },
      { label: 'The Art of Gifting', to: '/gifting' },
      { label: 'Birthday Gifts' },
    ],
  },
};

/**
 * Resolves route path + route params into a structured listing context consumed by
 * `useCatalogueDiscovery` and `ProductListingPage`.
 */
export function resolveListingContext({ routeType, category, subcategory, slug, searchQuery }) {
  if (routeType === 'search') {
    const trimmed = (searchQuery ?? '').trim();
    return {
      mode: 'search',
      eyebrow: 'Search Results',
      heading: trimmed ? `Results for “${trimmed}”` : 'Search the Catalogue.',
      description: trimmed
        ? 'Showing matching demonstration pieces filtered directly from the catalogue.'
        : 'Enter a piece name, metal, gemstone or category to explore.',
      media: null,
      breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Search' }],
      baseFilter: {},
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'featured',
      unknownContext: false,
    };
  }

  if (routeType === 'new-arrivals') {
    return {
      mode: 'new-arrivals',
      eyebrow: 'The Latest Edit',
      heading: 'New Arrivals.',
      description:
        'Recently introduced silhouettes in warm champagne-tone finishes and faceted crystal settings.',
      media: { src: ringsCampaign, alt: 'Gold-tone crystal rings resting on sunlit limestone' },
      breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'New Arrivals' }],
      baseFilter: { newArrivalOnly: true },
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'newest',
      unknownContext: false,
    };
  }

  if (routeType === 'bestsellers') {
    return {
      mode: 'bestsellers',
      // Live catalogue: `view=bestsellers` is an editorial ranking (`rankingSource: 'editorial'`),
      // not sales data, so the copy makes no popularity claim.
      eyebrow: 'The Editor’s Edit',
      heading: 'Forever Favourites.',
      description: 'Pieces selected and ordered by our editors.',
      media: {
        src: bestsellersCampaign,
        alt: 'Model wearing signature solitaire crystal ring and pendant necklace',
      },
      breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Editorial Favourites' }],
      baseFilter: { bestsellerOnly: true },
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'bestselling',
      unknownContext: false,
    };
  }

  if (routeType === 'collection') {
    const key = slug?.toLowerCase() || 'all';
    const known = COLLECTION_INTROS[key];
    if (!known) {
      return {
        mode: 'collection',
        eyebrow: 'Collections',
        heading: slug
          ? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          : 'Collection.',
        description: 'No curated pieces currently belong to this collection preview.',
        media: null,
        breadcrumbs: [
          { label: 'Home', to: '/' },
          { label: 'Collections', to: '/collections' },
          { label: slug || 'Collection' },
        ],
        baseFilter: { collection: key },
        lockedCategory: null,
        lockedSubcategory: null,
        subcategories: null,
        defaultSort: 'featured',
        unknownContext: true,
      };
    }
    return {
      mode: 'collection',
      ...known,
      baseFilter: key === 'all' ? {} : { collection: key },
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'featured',
      unknownContext: false,
    };
  }

  if (routeType === 'occasion') {
    const key = slug?.toLowerCase();
    const known = OCCASION_INTROS[key];
    return {
      mode: 'occasion',
      ...(known ?? {
        eyebrow: 'Shop by Occasion',
        heading: 'Occasion Jewellery.',
        description: 'Pieces curated for meaningful celebrations and daily moments.',
        media: null,
        breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Occasions' }],
      }),
      baseFilter: key ? { occasion: key } : {},
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'featured',
      unknownContext: !known,
    };
  }

  if (routeType === 'gifting') {
    const key = slug?.toLowerCase() || 'all';
    const known = GIFTING_INTROS[key];
    return {
      mode: 'gifting',
      ...(known ?? {
        eyebrow: 'The Art of Gifting',
        heading: 'Curated Gifts.',
        description: 'Explore timeless keepsakes across all jewellery categories.',
        media: { src: giftingCampaign, alt: '18k gold diamond ring in warm light' },
        breadcrumbs: [
          { label: 'Home', to: '/' },
          { label: 'The Art of Gifting', to: '/gifting' },
          { label: key },
        ],
      }),
      baseFilter: key === 'all' ? {} : { gifting: key },
      lockedCategory: null,
      lockedSubcategory: null,
      subcategories: null,
      defaultSort: 'featured',
      unknownContext: !known,
    };
  }

  // Category / Subcategory / All Jewellery (`/shop`, `/shop/:category`, `/shop/:category/:subcategory`)
  const catKey = category?.toLowerCase() || 'all';
  const subKey = subcategory?.toLowerCase() || null;
  const catIntro = CATEGORY_INTROS[catKey];
  const subcategories = catKey !== 'all' ? (CATEGORY_SUBCATEGORIES[catKey] ?? null) : null;
  const activeSubObj =
    subKey && subcategories ? subcategories.find((s) => s.slug === subKey) : null;

  if (!catIntro) {
    return {
      mode: 'category',
      eyebrow: 'Catalogue',
      heading: catKey.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      description: 'No pieces match this category identifier.',
      media: null,
      breadcrumbs: [
        { label: 'Home', to: '/' },
        { label: 'All Jewellery', to: '/shop' },
        { label: catKey },
      ],
      baseFilter: { category: catKey },
      lockedCategory: catKey,
      lockedSubcategory: subKey,
      subcategories: null,
      defaultSort: 'featured',
      unknownContext: true,
    };
  }

  const breadcrumbs = activeSubObj
    ? [
        { label: 'Home', to: '/' },
        { label: 'All Jewellery', to: '/shop' },
        { label: catIntro.breadcrumbs.at(-1).label, to: `/shop/${catKey}` },
        { label: activeSubObj.label },
      ]
    : catIntro.breadcrumbs;

  return {
    mode: catKey === 'all' ? 'all' : 'category',
    eyebrow: catIntro.eyebrow,
    heading: activeSubObj ? activeSubObj.label : catIntro.heading,
    description: catIntro.description,
    media: catIntro.media,
    breadcrumbs,
    baseFilter: {
      ...(catKey !== 'all' ? { category: catKey } : {}),
      ...(subKey ? { subcategory: subKey } : {}),
    },
    lockedCategory: catKey === 'all' ? null : catKey,
    lockedSubcategory: subKey,
    subcategories,
    defaultSort: 'featured',
    unknownContext: Boolean(subKey && !activeSubObj),
  };
}
