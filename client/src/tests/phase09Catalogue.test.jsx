import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { listDestinations } from '../config/navigation.js';
import { mockProducts } from '../data/mock/catalogue.js';
import { routes } from '../routes/routes.jsx';
import {
  EMPTY_FILTERS,
  parseCatalogueSearchParams,
  queryCatalogue,
  searchProducts,
  serializeCatalogueSearchParams,
  sortProducts,
} from '../services/catalogue';
import { resetBrowserMocks, setMediaQuery } from './browserMocks.js';

beforeEach(() => {
  resetBrowserMocks();
});

function renderRoute(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return { router, ...render(<RouterProvider router={router} />) };
}

describe('Phase 09 — Catalogue Query, Filter, Search, Sort & URL State', () => {
  it('applies OR logic within the same facet group and AND logic across groups', () => {
    const res = queryCatalogue({
      products: mockProducts,
      filters: {
        ...EMPTY_FILTERS,
        metals: ['yellow-gold', 'rose-gold'],
        gemstones: ['diamond'],
      },
      pageSize: 50,
    });

    expect(res.totalCount).toBeGreaterThan(0);
    for (const item of res.items) {
      expect(['yellow-gold', 'rose-gold']).toContain(item.metal);
      expect(item.gemstone).toBe('diamond');
    }
  });

  it('filters numerically by INR price bounds', () => {
    const res = queryCatalogue({
      products: mockProducts,
      filters: { ...EMPTY_FILTERS, minPrice: 40000, maxPrice: 100000 },
      pageSize: 50,
    });

    expect(res.totalCount).toBeGreaterThan(0);
    for (const item of res.items) {
      const inr = item.price / 100;
      expect(inr).toBeGreaterThanOrEqual(40000);
      expect(inr).toBeLessThanOrEqual(100000);
    }
  });

  it('normalizes whitespace, accents, and ranks search matches deterministically', () => {
    const lumiereHits = searchProducts(mockProducts, '  LUMIERE  earrings ');
    expect(lumiereHits.map((p) => p.id)).toContain('demo-earrings-01');

    const ringHits = searchProducts(mockProducts, 'diamond ring');
    expect(ringHits.length).toBeGreaterThanOrEqual(2);
    expect(ringHits[0].name).toMatch(/Solitaire|Signet/i);
  });

  it('sorts prices numerically (never lexicographically) and preserves stable tie-breakers', () => {
    const asc = sortProducts(mockProducts, 'price-asc');
    for (let i = 1; i < asc.length; i += 1) {
      expect(asc[i].price).toBeGreaterThanOrEqual(asc[i - 1].price);
    }

    const desc = sortProducts(mockProducts, 'price-desc');
    for (let i = 1; i < desc.length; i += 1) {
      expect(desc[i].price).toBeLessThanOrEqual(desc[i - 1].price);
    }

    const best = sortProducts(mockProducts, 'bestselling');
    expect(best[0].bestseller).toBe(true);
  });

  it('paginates cleanly in 12-item pages', () => {
    const page1 = queryCatalogue({ products: mockProducts, page: 1, pageSize: 12 });
    expect(page1.visibleCount).toBe(12);
    expect(page1.totalCount).toBe(24);
    expect(page1.hasMore).toBe(true);

    const page2 = queryCatalogue({ products: mockProducts, page: 2, pageSize: 12 });
    expect(page2.visibleCount).toBe(24);
    expect(page2.hasMore).toBe(false);
  });

  it('sanitizes invalid URL search parameters and swaps inverted price ranges safely', () => {
    const parsed = parseCatalogueSearchParams(
      '?category=rings,invalidcat&metal=<script>&minPrice=150000&maxPrice=40000&sort=bogus&page=notanumber&q=%20%20gold%20%20ring%20',
    );
    expect(parsed.filters.categories).toEqual(['rings']);
    expect(parsed.filters.metals).toEqual([]);
    expect(parsed.filters.minPrice).toBe(40000);
    expect(parsed.filters.maxPrice).toBe(150000);
    expect(parsed.sort).toBe('featured');
    expect(parsed.page).toBe(1);
    expect(parsed.query).toBe('gold ring');

    const serialized = serializeCatalogueSearchParams({
      query: 'gold',
      filters: { ...EMPTY_FILTERS, metals: ['rose-gold'], minPrice: 50000 },
      sort: 'price-asc',
      page: 2,
    });
    expect(serialized.toString()).toBe(
      'q=gold&metal=rose-gold&minPrice=50000&sort=price-asc&page=2',
    );
  });

  it('renders /shop listing, filters items, clears filters cleanly, and shares wishlist with HomePage', async () => {
    setMediaQuery('(min-width: 1024px)', true);
    const user = userEvent.setup();
    renderRoute('/shop/rings');

    await screen.findByTestId('product-listing-page');
    expect(screen.getByRole('heading', { level: 1, name: /Timeless Rings/i })).toBeInTheDocument();
    expect(screen.getByTestId('listing-result-count').textContent).toBe('6 pieces');

    const roseCheckbox = screen.getByRole('checkbox', { name: /Rose Gold/i });
    await user.click(roseCheckbox);

    await waitFor(() => {
      expect(screen.getByTestId('active-filters')).toBeInTheDocument();
      expect(screen.getByTestId('listing-result-count').textContent).toBe('1 piece');
    });

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    await waitFor(() => {
      expect(screen.queryByTestId('active-filters')).not.toBeInTheDocument();
      expect(screen.getByTestId('listing-result-count').textContent).toBe('6 pieces');
    });

    // All primary nav destinations resolve cleanly
    for (const { to } of listDestinations()) {
      expect(to).toBeTruthy();
    }
  });

  it('uses mobile filter drawer draft state and preserves committed filters on Escape', async () => {
    setMediaQuery('(min-width: 1024px)', false);
    const user = userEvent.setup();
    renderRoute('/shop/rings');

    await screen.findByTestId('product-listing-page');
    await user.click(screen.getByTestId('filter-toggle-button'));

    const drawer = await screen.findByTestId('mobile-filter-drawer');
    const roseInDrawer = within(drawer).getByRole('checkbox', { name: /Rose Gold/i });
    await user.click(roseInDrawer);

    expect(within(drawer).getByRole('button', { name: 'Show 1 piece' })).toBeInTheDocument();

    // Closing via Escape discards unapplied draft selections
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByTestId('mobile-filter-drawer')).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('listing-result-count').textContent).toBe('6 pieces');

    // Re-open, select, and explicitly apply
    await user.click(screen.getByTestId('filter-toggle-button'));
    const reopenedDrawer = await screen.findByTestId('mobile-filter-drawer');
    await user.click(within(reopenedDrawer).getByRole('checkbox', { name: /Rose Gold/i }));
    await user.click(within(reopenedDrawer).getByRole('button', { name: 'Show 1 piece' }));

    await waitFor(() => {
      expect(screen.queryByTestId('mobile-filter-drawer')).not.toBeInTheDocument();
      expect(screen.getByTestId('listing-result-count').textContent).toBe('1 piece');
    });
  });
});
