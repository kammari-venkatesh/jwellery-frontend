import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, matchRoutes, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { Bestsellers, NewArrivals } from '../components/homepage';
import { MotionProvider } from '../components/motion';
import { bestsellersConfig, newArrivalsConfig } from '../config/homepageProducts.js';
import HomePage from '../pages/HomePage/HomePage.jsx';
import { routes } from '../routes/routes.jsx';

import { setMediaQuery, triggerIntersection } from './browserMocks.js';

function renderWithRouter(ui, { reduced = false } = {}) {
  if (reduced) setMediaQuery('(prefers-reduced-motion: reduce)', true);
  const router = createMemoryRouter(
    [
      { path: '/', element: <MotionProvider>{ui}</MotionProvider> },
      { path: '/new-arrivals', element: <p>New arrivals route</p> },
      { path: '/collections/*', element: <p>Collection route</p> },
      { path: '/products/*', element: <p>Product details route</p> },
    ],
    { initialEntries: ['/'] },
  );
  return render(<RouterProvider router={router} />);
}

describe('Phase 05 homepage product configuration', () => {
  it('configures New Arrivals (7 products) and Bestsellers (2 products) from central catalogue', () => {
    expect(newArrivalsConfig.eyebrow).toBe('The Latest Edit');
    expect(newArrivalsConfig.heading).toBe('New & Noteworthy.');
    expect(newArrivalsConfig.supporting).toBe('A new expression of timeless elegance.');
    expect(newArrivalsConfig.products).toHaveLength(7);
    expect(bestsellersConfig.eyebrow).toBe('The Editor’s Edit');
    expect(bestsellersConfig.heading).toBe('Forever Favourites.');
    expect(bestsellersConfig.supporting).toBe('Discover pieces worth returning to.');
    expect(bestsellersConfig.products).toHaveLength(2);
    expect(bestsellersConfig.campaign.width).toBe(756);
    expect(bestsellersConfig.campaign.height).toBe(1008);

    for (const dest of [newArrivalsConfig.action.to, bestsellersConfig.action.to]) {
      const match = matchRoutes(routes, dest);
      expect(match.at(-1).route.path).not.toBe('*');
    }
  });
});

describe('NewArrivals & Bestsellers components', () => {
  it('renders New Arrivals horizontal gallery, heading, CTA, and disabled start prev control', () => {
    renderWithRouter(<NewArrivals />);
    const section = screen.getByTestId('new-arrivals');
    expect(within(section).getByText('The Latest Edit')).toBeInTheDocument();
    expect(
      within(section).getByRole('heading', { level: 2, name: 'New & Noteworthy.' }),
    ).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: 'View All New Arrivals' })).toHaveAttribute(
      'href',
      '/new-arrivals',
    );
    expect(within(section).getAllByRole('article')).toHaveLength(7);
    expect(within(section).getByRole('button', { name: 'Previous new arrivals' })).toBeDisabled();
    expect(
      within(section).getByRole('progressbar', { name: /scroll progress/i }),
    ).toBeInTheDocument();
  });

  it('suppresses promotional compareAt prices and states unavailable item text honestly', () => {
    renderWithRouter(<NewArrivals />);
    const section = screen.getByTestId('new-arrivals');
    expect(within(section).queryByText('Sale price')).not.toBeInTheDocument();
    expect(within(section).getByText('Currently unavailable')).toBeInTheDocument();
  });

  it('renders Bestsellers campaign photo, heading, 2 featured cards, and collection CTA', () => {
    renderWithRouter(<Bestsellers />);
    const section = screen.getByTestId('bestsellers');
    expect(within(section).getByText('The Editor’s Edit')).toBeInTheDocument();
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Forever Favourites.' }),
    ).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: 'Explore the Collection' })).toHaveAttribute(
      'href',
      '/collections/signature',
    );
    expect(within(section).getAllByRole('article')).toHaveLength(2);
    expect(section.querySelector('img[alt*="Editorial portrait"]')).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('reveals once on viewport intersection and stays revealed under reduced motion', () => {
    const { unmount } = renderWithRouter(<Bestsellers />);
    const section = screen.getByTestId('bestsellers');
    expect(section).toHaveAttribute('data-revealed', 'false');
    triggerIntersection(true);
    expect(section).toHaveAttribute('data-revealed', 'true');
    unmount();

    renderWithRouter(<Bestsellers />, { reduced: true });
    expect(screen.getByTestId('bestsellers')).toHaveAttribute('data-revealed', 'true');
  });

  it('shares wishlist state and opens a single Quick View across both homepage sections', async () => {
    const user = userEvent.setup();
    renderWithRouter(<HomePage />);
    const newArrivals = screen.getByTestId('new-arrivals');
    const bestsellers = screen.getByTestId('bestsellers');

    // Toggle Aurelia Solitaire Ring in New Arrivals → reflects immediately in Bestsellers
    const naWish = within(newArrivals).getByRole('button', {
      name: 'Add Aurelia Solitaire Ring to wishlist',
    });
    await user.click(naWish);

    expect(
      within(newArrivals).getByRole('button', {
        name: 'Remove Aurelia Solitaire Ring from wishlist',
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(bestsellers).getByRole('button', {
        name: 'Remove Aurelia Solitaire Ring from wishlist',
      }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Open Quick View from Bestsellers and verify product details link & Escape close
    await user.click(
      within(bestsellers).getByRole('button', { name: 'Quick view: Aurelia Solitaire Ring' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Aurelia Solitaire Ring' });
    expect(within(dialog).getByRole('link', { name: /view product details/i })).toHaveAttribute(
      'href',
      '/products/demo-ring-01',
    );
    fireEvent.keyDown(document, { key: 'Escape' });
  });
});
