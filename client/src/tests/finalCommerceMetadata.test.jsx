import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { CheckoutQuote } from '../components/checkout';
import { compareQuote } from '../hooks/useCheckoutQuote.js';
import { accountLookupIds, resolveAccountBag } from '../services/bag';
import {
  carryCartDisplay,
  carryWishlistDisplay,
  normalizeCart,
  normalizeDisplay,
  normalizeQuote,
  normalizeWishlist,
} from '../services/commerce/commerceApi.js';

import { EMPTY_CART, installMockApi, ok, SAMPLE_CUSTOMER } from './mockApi.js';
import { renderRoute } from './renderWithRouter.jsx';

/**
 * Final commerce integration: additive server display metadata (Phase 17 contract, "Additive
 * display metadata for Phase 20B") in the account bag, drawer, wishlist and checkout. MOCKED API
 * (unit tests only); the live backend coverage is `e2e-live/commerceDisplay.live.spec.js`.
 *
 * `syn-*` ids are deliberately absent from the illustrative catalogue: anything shown for them
 * can only come from the server's display metadata.
 */
const IMAGE = 'https://media.example.test/products/syn-ring-01/primary.jpg';
const RING = { productId: 'syn-ring-01', variantId: 'syn-ring-01-v-gold-12' };
const RING_B = { productId: 'syn-ring-01', variantId: 'syn-ring-01-v-rose-14' };
const ARCHIVED = { productId: 'syn-pendant-02', variantId: 'syn-pendant-02-v-1' };
const PRIVATE = { productId: 'syn-draft-03', variantId: 'syn-draft-03-v-1' };
const FIXTURE_RING = { productId: 'demo-ring-01', variantId: 'demo-ring-01--yellow-gold--12' };

const display = (name, slug, image = null) => ({
  name,
  slug,
  image: image ? { url: image, alt: `${name}, front view`, role: 'primary' } : null,
});
const line = (identity, overrides = {}) => ({
  ...identity,
  quantity: 1,
  status: 'available',
  unitPricePaise: 125050,
  availableQuantity: 5,
  display: display('Celeste Band', 'celeste-band', IMAGE),
  variantDescription: 'polished · Size 12',
  ...overrides,
});
const cart = (lines, overrides = {}) => ({
  ...EMPTY_CART,
  revision: 4,
  lines,
  valid: lines.every((entry) => entry.status === 'available'),
  merchandiseSubtotalPaise: lines
    .filter((entry) => entry.status === 'available')
    .reduce((sum, entry) => sum + entry.unitPricePaise * entry.quantity, 0),
  ...overrides,
});
const withoutDisplay = (entry) => {
  const copy = { ...entry };
  delete copy.display;
  delete copy.variantDescription;
  return copy;
};
const signedIn = (routes) =>
  installMockApi({ 'GET /auth/session': ok({ customer: SAMPLE_CUSTOMER }), ...routes });
const catalogueCalls = (api) =>
  api.calls.filter((call) => !/^\/(auth\/session|me\/(cart|wishlist))/.test(call.path));

describe('display metadata normalisation', () => {
  it('keeps the legacy shape when the fields are absent and null when the server says null', () => {
    const legacy = normalizeCart(cart([withoutDisplay(line(RING))]));
    expect(legacy.lines[0]).not.toHaveProperty('display');
    expect(legacy.lines[0]).not.toHaveProperty('variantDescription');
    const hidden = normalizeCart(cart([line(RING, { display: null, variantDescription: null })]));
    expect(hidden.lines[0].display).toBeNull();
    expect(hidden.lines[0].variantDescription).toBeNull();
  });

  it('leaves price, stock and status exactly as the server sent them', () => {
    const withMeta = normalizeCart(cart([line(RING, { quantity: 2 })]));
    const legacy = normalizeCart(cart([withoutDisplay(line(RING, { quantity: 2 }))]));
    const strip = ({ lines, ...rest }) => ({ ...rest, lines: lines.map(withoutDisplay) });
    expect(strip(withMeta)).toEqual(legacy);
    expect(withMeta.merchandiseSubtotalPaise).toBe(250100);
  });

  it('accepts only plain HTTPS images and safe slugs and names', () => {
    expect(normalizeDisplay(display('A', 'a-b', IMAGE))).toEqual({
      name: 'A',
      slug: 'a-b',
      image: { url: IMAGE, alt: 'A, front view' },
    });
    for (const url of [
      'http://media.example.test/a.jpg',
      'javascript:alert(1)',
      'https://user:pw@media.example.test/a.jpg',
      'https://media.example.test/a.jpg?token=1',
      'https://media.example.test/a.jpg#x',
      'data:image/png;base64,AAAA',
    ]) {
      expect(normalizeDisplay(display('A', 'a', url)).image).toBeNull();
    }
    expect(normalizeDisplay(display('A', '../admin')).slug).toBeNull();
    expect(normalizeDisplay({ name: 'bad\u0000name', slug: 'a', image: null })).toBeNull();
    expect(normalizeDisplay({ name: '   ', slug: 'a', image: null })).toBeNull();
    expect(normalizeDisplay('Ring')).toBeNull();
  });

  it('adds display to wishlist items and quote lines without changing the legacy fields', () => {
    const wishlist = normalizeWishlist({
      revision: 2,
      items: [
        {
          productId: RING.productId,
          addedAt: '2026-12-01T00:00:00.000Z',
          status: 'archived',
          product: null,
          display: { name: 'Old Pendant', slug: null, image: null },
        },
      ],
    });
    expect(wishlist.items[0]).toMatchObject({
      status: 'archived',
      product: null,
      display: { name: 'Old Pendant', slug: null, image: null },
    });
    const quote = normalizeQuote({
      status: 'incomplete',
      lines: [line(RING)],
      valid: true,
      blockers: [],
      totals: { merchandiseSubtotalPaise: 125050, currency: 'INR' },
    });
    expect(quote.lines[0].display.name).toBe('Celeste Band');
    expect(quote.lines[0].variantDescription).toBe('polished · Size 12');
    expect(quote.payable).toBe(false);
  });
});

describe('mutation responses keep display metadata for unchanged identities', () => {
  it('carries bag display by product and variant only', () => {
    const previous = normalizeCart(cart([line(RING), line(ARCHIVED)]));
    const next = normalizeCart(
      cart([
        withoutDisplay(line(RING, { quantity: 3 })),
        withoutDisplay(line(RING_B)),
        withoutDisplay(line({ productId: 'syn-other-09', variantId: ARCHIVED.variantId })),
      ]),
    );
    const merged = carryCartDisplay(previous, next);
    expect(merged.lines[0]).toMatchObject({ quantity: 3, display: { name: 'Celeste Band' } });
    // A new variant or a reused variant id under another product is never named from old data.
    expect(merged.lines[1]).not.toHaveProperty('display');
    expect(merged.lines[2]).not.toHaveProperty('display');
    expect(merged.revision).toBe(next.revision);
    expect(carryCartDisplay(null, next)).toBe(next);
  });

  it('never overrides display metadata the new response carries', () => {
    const previous = normalizeCart(cart([line(RING)]));
    const next = normalizeCart(cart([line(RING, { display: null })]));
    expect(carryCartDisplay(previous, next).lines[0].display).toBeNull();
  });

  it('carries wishlist display by product', () => {
    const previous = normalizeWishlist({
      revision: 1,
      items: [{ productId: 'syn-a', status: 'available', display: display('A', 'a') }],
    });
    const next = normalizeWishlist({
      revision: 2,
      items: [
        { productId: 'syn-a', status: 'available' },
        { productId: 'syn-b', status: 'available' },
      ],
    });
    const merged = carryWishlistDisplay(previous, next);
    expect(merged.items[0].display.name).toBe('A');
    expect(merged.items[1]).not.toHaveProperty('display');
  });
});

describe('account bag presentation', () => {
  it('names lines from display and only looks up lines without it', () => {
    const data = normalizeCart(
      cart([
        line(RING),
        line(ARCHIVED, {
          status: 'unavailable',
          unitPricePaise: null,
          availableQuantity: 0,
          display: { name: 'Lumen Pendant', slug: null, image: null },
          variantDescription: null,
        }),
        line(PRIVATE, {
          status: 'removed',
          unitPricePaise: null,
          availableQuantity: 0,
          display: null,
          variantDescription: null,
        }),
        withoutDisplay(line(FIXTURE_RING)),
      ]),
    );
    expect(accountLookupIds(data)).toEqual([FIXTURE_RING.productId]);
    const resolved = resolveAccountBag(data, () => ({ status: 'missing' }));
    const [ring, archived, hidden] = resolved.items;
    expect(ring).toMatchObject({
      name: 'Celeste Band',
      summary: 'polished · Size 12',
      href: `/products/celeste-band?variant=${RING.variantId}`,
      image: { src: IMAGE, alt: 'Celeste Band, front view' },
      unitPrice: 125050,
      status: 'available',
    });
    expect(archived).toMatchObject({ name: 'Lumen Pendant', href: null, image: null });
    expect(archived.product).toBeNull();
    expect(hidden).toMatchObject({ name: 'Piece no longer available', href: null, image: null });
    expect(resolved.checkoutReady).toBe(false);
  });

  it('never uses a cached catalogue price instead of the server price', () => {
    const data = normalizeCart(cart([line(FIXTURE_RING, { unitPricePaise: 1999950 })]));
    const lookup = () => ({ status: 'missing' });
    const resolved = resolveAccountBag(data, lookup);
    expect(resolved.items[0].unitPrice).toBe(1999950);
    expect(resolved.items[0].lineTotal).toBe(1999950);
    expect(resolved.subtotal).toBe(1999950);
  });

  it('shows the bag page from display metadata with no catalogue request', async () => {
    const api = signedIn({
      'GET /me/cart': ok({
        cart: cart([
          line(RING, { quantity: 2 }),
          line(RING_B, {
            display: display('Celeste Band', 'celeste-band', IMAGE),
            variantDescription: 'brushed · Size 14',
            status: 'quantity-unavailable',
            availableQuantity: 1,
            quantity: 3,
          }),
          line(ARCHIVED, {
            status: 'unavailable',
            unitPricePaise: null,
            availableQuantity: 0,
            display: { name: 'Lumen Pendant', slug: null, image: null },
            variantDescription: null,
          }),
        ]),
      }),
    });
    renderRoute('/bag');
    const lines = await screen.findAllByTestId('bag-line');
    expect(lines).toHaveLength(3);
    expect(within(lines[0]).getByRole('link', { name: 'Celeste Band' })).toHaveAttribute(
      'href',
      `/products/celeste-band?variant=${RING.variantId}`,
    );
    expect(lines[0]).toHaveTextContent('polished · Size 12');
    expect(lines[0].querySelector('img')).toHaveAttribute('src', IMAGE);
    expect(lines[1]).toHaveTextContent('brushed · Size 14');
    expect(within(lines[1]).getByTestId('bag-line-stock')).toHaveTextContent('Only 1 available');
    expect(lines[2]).toHaveTextContent('Lumen Pendant');
    expect(within(lines[2]).queryByRole('link')).not.toBeInTheDocument();
    expect(within(lines[2]).queryByRole('button', { name: /Move to Wishlist/ })).toBeNull();
    expect(screen.getByTestId('bag-subtotal')).toHaveTextContent('₹2,501');
    expect(screen.getByRole('button', { name: 'Proceed to Checkout' })).toBeDisabled();
    expect(catalogueCalls(api)).toEqual([]);
  });

  it('keeps names after a quantity change whose response has no display metadata', async () => {
    const api = signedIn({
      'GET /me/cart': ok({ cart: cart([line(RING)]) }),
      [`PATCH /me/cart/items/${RING.variantId}`]: ok({
        cart: cart([withoutDisplay(line(RING, { quantity: 2 }))], { revision: 5 }),
      }),
    });
    const user = userEvent.setup();
    renderRoute('/bag');
    await screen.findAllByTestId('bag-line');
    await user.click(screen.getByRole('button', { name: /Increase quantity/ }));
    await waitFor(() => expect(screen.getByTestId('bag-subtotal')).toHaveTextContent('₹2,501'));
    const [only] = screen.getAllByTestId('bag-line');
    expect(within(only).getByRole('link', { name: 'Celeste Band' })).toBeInTheDocument();
    expect(only).toHaveTextContent('polished · Size 12');
    expect(api.callsTo('GET /me/cart')).toHaveLength(1);
  });

  it('shows a neutral label when display is null and never a guessed link or image', async () => {
    signedIn({
      'GET /me/cart': ok({
        cart: cart([
          line(PRIVATE, {
            status: 'unavailable',
            unitPricePaise: null,
            availableQuantity: 0,
            display: null,
            variantDescription: null,
          }),
        ]),
      }),
    });
    renderRoute('/bag');
    const [only] = await screen.findAllByTestId('bag-line');
    expect(only).toHaveTextContent('Piece in your bag');
    expect(within(only).queryByRole('link')).toBeNull();
    expect(only.querySelector('img')).toBeNull();
  });
});

describe('account wishlist presentation', () => {
  it('names saved pieces from display, including a name-only archived piece', async () => {
    const api = signedIn({
      'GET /me/wishlist': ok({
        wishlist: {
          revision: 3,
          limit: 200,
          items: [
            {
              productId: RING.productId,
              addedAt: '2026-12-01T00:00:00.000Z',
              status: 'available',
              product: { id: RING.productId, slug: 'celeste-band', name: 'Celeste Band' },
              display: display('Celeste Band', 'celeste-band', IMAGE),
            },
            {
              productId: ARCHIVED.productId,
              addedAt: '2026-12-01T00:00:00.000Z',
              status: 'archived',
              product: null,
              display: { name: 'Lumen Pendant', slug: null, image: null },
            },
            {
              productId: PRIVATE.productId,
              addedAt: '2026-12-01T00:00:00.000Z',
              status: 'removed',
              product: null,
              display: null,
            },
          ],
        },
      }),
      [`DELETE /me/wishlist/items/${ARCHIVED.productId}`]: ok({
        wishlist: { revision: 4, limit: 200, items: [] },
      }),
    });
    const user = userEvent.setup();
    renderRoute('/wishlist');
    const grid = await screen.findByTestId('wishlist-grid');
    expect(within(grid).getByRole('link', { name: 'Celeste Band' })).toHaveAttribute(
      'href',
      '/products/celeste-band',
    );
    expect(grid.querySelector('img')).toHaveAttribute('src', IMAGE);
    // No price is guessed for a piece the catalogue has not priced.
    expect(grid).not.toHaveTextContent('₹');
    const gone = screen.getByTestId('wishlist-gone');
    expect(gone).toHaveTextContent('2 saved pieces are no longer available');
    const list = within(gone).getByTestId('wishlist-gone-list');
    expect(list).toHaveTextContent('Lumen Pendant');
    expect(list).toHaveTextContent('A saved piece');
    expect(within(list).queryByRole('link')).toBeNull();
    await user.click(
      within(list).getByRole('button', { name: 'Remove Lumen Pendant from your wishlist' }),
    );
    await waitFor(() =>
      expect(api.callsTo(`DELETE /me/wishlist/items/${ARCHIVED.productId}`)).toHaveLength(1),
    );
    await waitFor(() => expect(screen.queryByTestId('wishlist-gone')).toBeNull());
    expect(catalogueCalls(api).filter((call) => call.method === 'GET')).toEqual([]);
  });
});

describe('checkout presentation', () => {
  it('names quote lines from their own display metadata', () => {
    const quote = normalizeQuote({
      status: 'invalid',
      lines: [
        line(RING, { status: 'quantity-unavailable', availableQuantity: 1, quantity: 2 }),
        line(PRIVATE, {
          status: 'unavailable',
          unitPricePaise: null,
          display: null,
          variantDescription: null,
        }),
      ],
      valid: false,
      blockers: ['CART_INVALID'],
      totals: { merchandiseSubtotalPaise: 0, currency: 'INR' },
    });
    const compared = compareQuote(quote, [
      { key: PRIVATE.variantId, name: 'Lumen Pendant', summary: '', unitPrice: null },
    ]);
    expect(compared[0]).toMatchObject({ name: 'Celeste Band', summary: 'polished · Size 12' });
    // A hidden quote line keeps the account bag's own label, or a neutral one.
    expect(compared[1].name).toBe('Lumen Pendant');
    render(<CheckoutQuote items={[]} state={{ status: 'ready', quote, retry: () => {} }} />);
    expect(screen.getByTestId('quote-problems')).toHaveTextContent(
      'Celeste Band (polished · Size 12): Only 1 available now.',
    );
    expect(screen.getByTestId('quote-problems')).toHaveTextContent('Piece: Currently unavailable.');
    expect(screen.getByTestId('quote-payable')).toHaveTextContent('Not yet calculated');
  });
});
