import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { bestsellersConfig, newArrivalsConfig } from '../config/homepageProducts.js';
import { useLiveShelf } from '../hooks/useHomepageShelf.js';
import { resetProductRefsForTests } from '../services/catalogue/productRefs.js';
import { liveCatalogue } from '../services/catalogue/source.js';

/**
 * Phase 19B homepage Bestsellers against the Phase 16 curated contract — MOCKED API.
 * `view=bestsellers` returns ranked products only, in ascending editorial rank, labelled
 * `meta.rankingSource: 'editorial'`. The shelf must keep that order, never pad missing
 * positions with unranked products, and omit itself when nothing ranked is returned.
 */

const card = (id) => ({
  id,
  slug: id,
  name: `Ranked ${id}`,
  featured: false,
  category: { slug: 'rings', name: 'Rings' },
  subcategory: null,
  collections: [],
  image: null,
  priceFromPaise: 150000,
  priceToPaise: 150000,
  currency: 'INR',
  availability: 'in-stock',
  variantCount: 1,
});

function listing(items, meta = {}) {
  return {
    success: true,
    data: { items, facets: {} },
    meta: {
      page: 1,
      pageSize: 2,
      totalItems: items.length,
      totalPages: items.length ? 1 : 0,
      hasNextPage: false,
      rankingSource: 'editorial',
      ...meta,
    },
    requestId: 'req-test',
  };
}

function stub(handler) {
  const calls = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const url = new URL(String(input), 'http://localhost');
      calls.push(url);
      const [status, payload] = handler(url);
      return new Response(JSON.stringify(payload), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }),
  );
  return calls;
}

beforeEach(() => {
  liveCatalogue.cache.clear();
  window.localStorage.clear();
  resetProductRefsForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('homepage Bestsellers — curated editorial view (MOCKED API)', () => {
  it('requests only the curated view, in editorial rank order, two pieces', async () => {
    const calls = stub(() => [200, listing([card('rank-1'), card('rank-2')])]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    expect(result.current.status).toBe('loading');
    expect(result.current.products).toHaveLength(2);
    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(calls).toHaveLength(1);
    expect(calls[0].pathname).toBe('/api/v1/products');
    expect(Object.fromEntries(calls[0].searchParams)).toEqual({
      view: 'bestsellers',
      sort: 'bestselling',
      page: '1',
      pageSize: '2',
    });
    // Order is the API's (ascending rank); nothing is re-sorted locally.
    expect(result.current.products.map((p) => p.id)).toEqual(['rank-1', 'rank-2']);
  });

  it('keeps the API order exactly as returned', async () => {
    stub(() => [200, listing([card('zeta'), card('alpha')])]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.products.map((p) => p.id)).toEqual(['zeta', 'alpha']);
  });

  it('shows a single ranked piece without filling the second position', async () => {
    const calls = stub(() => [200, listing([card('only-ranked')])]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.products.map((p) => p.id)).toEqual(['only-ranked']);
    expect(result.current.products.some((p) => p.placeholder)).toBe(false);
    // No second request (for example a general listing) is made to pad the shelf.
    expect(calls).toHaveLength(1);
  });

  it('is omitted when no product is ranked', async () => {
    const calls = stub(() => [200, listing([])]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    await waitFor(() => expect(result.current.status).toBe('empty'));
    expect(result.current.products).toEqual([]);
    expect(calls).toHaveLength(1);
  });

  it('is omitted when the response does not confirm an editorial ranking', async () => {
    stub(() => [200, listing([card('rank-1')], { rankingSource: undefined })]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    await waitFor(() => expect(result.current.status).toBe('empty'));
    expect(result.current.products).toEqual([]);
  });

  it('is omitted when the catalogue is unavailable', async () => {
    stub(() => [
      503,
      { success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'x' }, requestId: 'r' },
    ]);
    const { result } = renderHook(() => useLiveShelf(bestsellersConfig));
    await waitFor(() => expect(result.current.status).toBe('error'), { timeout: 4000 });
    expect(result.current.products).toEqual([]);
  });

  it('does not apply the ranking requirement to New & Noteworthy', async () => {
    stub(() => [200, listing([card('new-1')], { rankingSource: undefined })]);
    const { result } = renderHook(() => useLiveShelf(newArrivalsConfig));
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.products.map((p) => p.id)).toEqual(['new-1']);
  });
});
