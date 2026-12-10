import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, matchRoutes, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { ShopByCategory } from '../components/homepage';
import { MotionProvider } from '../components/motion';
import { homepageCategorySection } from '../config/homepageCategories.js';
import { routes } from '../routes/routes.jsx';

import { setMediaQuery, triggerIntersection } from './browserMocks.js';

function renderCategories({ reduced = false } = {}) {
  if (reduced) setMediaQuery('(prefers-reduced-motion: reduce)', true);
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <MotionProvider>
            <ShopByCategory />
          </MotionProvider>
        ),
      },
      { path: '/shop/*', element: <p>Shop destination</p> },
    ],
    { initialEntries: ['/'] },
  );
  const utils = render(<RouterProvider router={router} />);
  return { ...utils, section: screen.getByTestId('shop-by-category'), router };
}

describe('ShopByCategory configuration', () => {
  it('defines the approved copy, four portrait categories and valid routes', () => {
    expect(homepageCategorySection.eyebrow).toBe('Find Your Signature');
    expect(homepageCategorySection.heading).toBe('Discover Your Style.');
    expect(homepageCategorySection.supporting).toBe('Pieces for every expression of you.');
    expect(homepageCategorySection.categories.map((c) => c.name)).toEqual([
      'Rings',
      'Earrings',
      'Necklaces',
      'Bracelets',
    ]);
    for (const cat of homepageCategorySection.categories) {
      expect(cat.image).toMatch(/\.webp$/);
      expect(cat.width).toBe(896);
      expect(cat.height).toBe(1152);
      const match = matchRoutes(routes, cat.to);
      expect(match.at(-1).route.path).not.toBe('*');
    }
  });
});

describe('ShopByCategory component', () => {
  it('renders semantic heading, four navigable category links, and lazy portrait imagery', () => {
    const { section } = renderCategories();
    expect(within(section).getByText('Find Your Signature')).toBeInTheDocument();
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Discover Your Style.' }),
    ).toBeInTheDocument();
    expect(within(section).getByText('Pieces for every expression of you.')).toBeInTheDocument();

    const links = within(section).getAllByRole('link');
    expect(links).toHaveLength(4);
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/shop/rings',
      '/shop/earrings',
      '/shop/necklaces',
      '/shop/bracelets',
    ]);

    const imgs = section.querySelectorAll('img');
    expect(imgs).toHaveLength(4);
    for (const img of imgs) {
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('width', '896');
      expect(img).toHaveAttribute('height', '1152');
      expect(img.getAttribute('alt').length).toBeGreaterThan(10);
    }
  });

  it('reveals once on intersection and starts revealed under reduced motion', () => {
    const { section, unmount } = renderCategories();
    expect(section).toHaveAttribute('data-revealed', 'false');
    triggerIntersection(true);
    expect(section).toHaveAttribute('data-revealed', 'true');
    triggerIntersection(false);
    expect(section).toHaveAttribute('data-revealed', 'true');
    unmount();

    const { section: reducedSection } = renderCategories({ reduced: true });
    expect(reducedSection).toHaveAttribute('data-revealed', 'true');
  });
});
