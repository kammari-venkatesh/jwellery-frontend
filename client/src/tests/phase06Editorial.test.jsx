import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, matchRoutes, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { FeaturedCollections, GiftingEditorial, ShopByOccasion } from '../components/homepage';
import { MotionProvider } from '../components/motion';
import { featuredCollectionsConfig } from '../config/homepageCollections.js';
import { giftBudgetRanges, homepageGiftingConfig } from '../config/homepageGifting.js';
import { shopByOccasionConfig } from '../config/homepageOccasions.js';
import { routes } from '../routes/routes.jsx';

import { setMediaQuery, triggerIntersection } from './browserMocks.js';

function renderInRouter(ui, { reduced = false } = {}) {
  if (reduced) setMediaQuery('(prefers-reduced-motion: reduce)', true);
  const router = createMemoryRouter(
    [
      { path: '/', element: <MotionProvider>{ui}</MotionProvider> },
      { path: '/collections/*', element: <p>Collection preview</p> },
      { path: '/occasions/*', element: <p>Occasion preview</p> },
      { path: '/gifting/*', element: <p>Gifting subpage</p> },
      { path: '/gifting', element: <p>Gifting preview</p> },
    ],
    { initialEntries: ['/'] },
  );
  return render(<RouterProvider router={router} />);
}

describe('Phase 06 configuration', () => {
  it('defines collections, occasions, gifting copy and dormant budget config with valid routes', () => {
    expect(featuredCollectionsConfig.eyebrow).toBe('The Signature Edits');
    expect(featuredCollectionsConfig.heading).toBe('Collections with Character.');
    expect(featuredCollectionsConfig.collections.map((c) => c.name)).toEqual([
      'Everyday Gold',
      'Modern Heirlooms',
    ]);

    expect(shopByOccasionConfig.eyebrow).toBe('Every Moment Matters');
    expect(shopByOccasionConfig.heading).toBe('For Every Occasion.');
    expect(shopByOccasionConfig.occasions.map((o) => o.name)).toEqual([
      'Wedding',
      'Everyday',
      'Celebrations',
    ]);

    expect(homepageGiftingConfig.eyebrow).toBe('The Art of Gifting');
    expect(homepageGiftingConfig.heading).toBe('Beautifully Given.');
    expect(homepageGiftingConfig.primaryAction.to).toBe('/gifting');
    expect(homepageGiftingConfig.secondaryLinks.map((l) => l.label)).toEqual([
      'Gifts for Her',
      'Anniversary Gifts',
      'Birthday Gifts',
    ]);
    expect(giftBudgetRanges.enabled).toBe(false);

    const destinations = [
      ...featuredCollectionsConfig.collections.map((c) => c.to),
      ...shopByOccasionConfig.occasions.map((o) => o.to),
      homepageGiftingConfig.primaryAction.to,
      ...homepageGiftingConfig.secondaryLinks.map((l) => l.to),
    ];
    for (const to of destinations) {
      const match = matchRoutes(routes, to);
      expect(match.at(-1).route.path).not.toBe('*');
    }
  });
});

describe('Phase 06 sections', () => {
  it('renders Featured Collections with asymmetric stagger marker and destination links', () => {
    renderInRouter(<FeaturedCollections />);
    const section = screen.getByTestId('featured-collections');
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Collections with Character.' }),
    ).toBeInTheDocument();
    expect(within(section).getByTestId('collection-card-everyday-gold')).toHaveAttribute(
      'data-offset',
      'base',
    );
    expect(within(section).getByTestId('collection-card-modern-heirlooms')).toHaveAttribute(
      'data-offset',
      'staggered',
    );
    const links = within(section).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/collections/everyday-gold',
      '/collections/modern-heirlooms',
    ]);
  });

  it('renders Shop by Occasion with 3 lazy lifestyle occasion links', () => {
    renderInRouter(<ShopByOccasion />);
    const section = screen.getByTestId('shop-by-occasion');
    expect(
      within(section).getByRole('heading', { level: 2, name: 'For Every Occasion.' }),
    ).toBeInTheDocument();
    const links = within(section).getAllByRole('link');
    expect(links).toHaveLength(3);
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/occasions/wedding',
      '/occasions/everyday',
      '/occasions/celebrations',
    ]);
  });

  it('renders GiftingEditorial with primary CTA, hairline links, and hides budget ranges by default', () => {
    renderInRouter(<GiftingEditorial />);
    const section = screen.getByTestId('art-of-gifting');
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Beautifully Given.' }),
    ).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: 'Explore Gifts' })).toHaveAttribute(
      'href',
      '/gifting',
    );
    expect(within(section).getByRole('link', { name: 'Gifts for Her' })).toHaveAttribute(
      'href',
      '/gifting/for-her',
    );
    expect(within(section).queryByText(/Under ₹5,000/i)).not.toBeInTheDocument();
  });

  it('triggers viewport reveal once and renders revealed upfront under reduced motion', () => {
    const { unmount } = renderInRouter(<GiftingEditorial />);
    const section = screen.getByTestId('art-of-gifting');
    expect(section).toHaveAttribute('data-revealed', 'false');
    triggerIntersection(true);
    expect(section).toHaveAttribute('data-revealed', 'true');
    unmount();

    renderInRouter(<FeaturedCollections />, { reduced: true });
    expect(screen.getByTestId('featured-collections')).toHaveAttribute('data-revealed', 'true');
  });
});
