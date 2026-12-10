/**
 * Homepage Phase 06 configuration — The Art of Gifting.
 *
 * Temporary asset note: Dedicated unbranded ivory keepsake box photography awaits image-generation
 * quota recovery (HTTP 429 RESOURCE_EXHAUSTED). Uses an authorized temporary still-life WebP in
 * src/assets/gifting/; never claims this preview imagery represents actual packaging supplied.
 */
import giftingCampaignImage from '../assets/gifting/gifting-temporary-campaign.webp';

export const giftBudgetRanges = Object.freeze({
  /** Disabled publicly until matching catalogue pricing exists and budget filters are approved. */
  enabled: false,
  items: Object.freeze([
    { id: 'under-5000', label: 'Under ₹5,000', maxPaise: 500000, to: '/gifting/under-5000' },
    { id: 'under-10000', label: 'Under ₹10,000', maxPaise: 1000000, to: '/gifting/under-10000' },
    { id: 'under-25000', label: 'Under ₹25,000', maxPaise: 2500000, to: '/gifting/under-25000' },
  ]),
});

export const homepageGiftingConfig = Object.freeze({
  id: 'art-of-gifting',
  eyebrow: 'The Art of Gifting',
  heading: 'Beautifully Given.',
  supporting: 'For the moments and people that matter most.',
  primaryAction: Object.freeze({
    label: 'Explore Gifts',
    to: '/gifting',
  }),
  secondaryLinks: Object.freeze([
    { id: 'for-her', label: 'Gifts for Her', to: '/gifting/for-her' },
    { id: 'anniversary', label: 'Anniversary Gifts', to: '/gifting/anniversary' },
    { id: 'birthday', label: 'Birthday Gifts', to: '/gifting/birthday' },
  ]),
  campaign: Object.freeze({
    src: giftingCampaignImage,
    alt: '18k gold diamond solitaire ring beside sculptural ivory silk folds in soft directional studio light (illustrative temporary campaign composition)',
    width: 1080,
    height: 810,
    isTemporaryAsset: true,
  }),
  budgetRanges: giftBudgetRanges,
});
