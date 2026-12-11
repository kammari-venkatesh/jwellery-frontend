# Customer Commerce Architecture (Phase 19C)

This document covers how the storefront (`frontend/client`) uses the Phase 17 customer commerce
API. The exact endpoint mapping is in `PHASE19C_IMPLEMENTATION_PLAN.md` §1.

## Layers

| Layer            | File                                                          | Responsibility                                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| HTTP             | `services/http/httpClient.js`                                 | Same-origin cookie session; `get/post/put/patch/delete`. Extra headers are allow-listed to `Idempotency-Key` only, so credentials and authorization headers can never be set by script. A single retry applies to GET network failures only.                                                                                                                       |
| Adapter          | `services/commerce/commerceApi.js`                            | The exact Phase 17 requests. It sends identity and quantity only, never prices or names. Every response is normalised defensively (`normalizeCart`, `normalizeWishlist`, `normalizeAddresses`, `normalizeQuote`, `normalizeOrder*`): unknown money stays `null`, unknown statuses become `unavailable`, and malformed lines are dropped and mark the cart invalid. |
| Merge            | `services/commerce/guestMerge.js`, `state/useAccountMerge.js` | Retry-safe guest → account merge (see `GUEST_MERGE_INTEGRATION.md`).                                                                                                                                                                                                                                                                                               |
| Account resource | `hooks/useAccountResource.js`                                 | One private server resource per signed-in customer. It reads once per owner and serialises mutations through a promise queue. Stale responses are ignored: a response is dropped if its owner changed or its `revision` is older than what is shown. A failed read is an `error`, never an empty list.                                                             |
| Providers        | `state/BagContext.jsx`, `state/WishlistContext.jsx`           | The single existing bag and wishlist providers, now with two sources (below). There are no competing providers.                                                                                                                                                                                                                                                    |
| Display          | `services/bag/resolveAccountBag.js`                           | Server status, price and subtotal; the catalogue supplies presentation only.                                                                                                                                                                                                                                                                                       |
| Messages         | `services/commerce/messages.js`                               | Honest failure wording. It never claims success and never implies that local data replaced account data.                                                                                                                                                                                                                                                           |

## Two sources, never mixed

|                          | Guest (signed out)                                                                            | Customer (signed in)                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bag                      | Device bag `ayra:bag:v2` (identity and quantity), validated on read, synchronised across tabs | `GET /me/cart` in memory, keyed by the customer's public id                                                                                                           |
| Wishlist                 | Device ids `ayra:wishlist:v2`                                                                 | `GET /me/wishlist` in memory                                                                                                                                          |
| Prices, status, subtotal | Current catalogue (labelled "Current catalogue prices")                                       | Server cart (labelled "Prices checked with your account bag")                                                                                                         |
| Mutations                | Synchronous local                                                                             | Server first. The bag line shows `aria-busy` until acknowledged, with no optimistic quantities. Wishlist hearts are optimistic set operations, rolled back on refusal |

- Server bag and wishlist data is **never** written to Web Storage and **never** copied into the
  device stores.
- The device stores stay on the device while signed in. They change only through acknowledged
  merges.
- On sign-out, expiry or an account switch, the owner changes and the in-memory server state is
  discarded at once. Customer A's lines cannot render in customer B's session: responses check
  the owner before they are applied.

Provider value (both modes):

- Always present: `mode`, `status` (`ready`, or in account mode `loading` / `error`), `error`,
  `retry`, `lines`, `count`, `addItem`, `removeItem`, `updateQuantity`.
- Account-only extras: `serverCart`, `busy` (variantIds in flight) and `merge`.
- Return values: in account mode the actions return Promises. Callers `await` them, which also
  works with the synchronous guest results:
  - `addItem` resolves `{status: added|incremented|limit|invalid|error, count}`.
  - `updateQuantity` and `removeItem` resolve `true` or `{ok:false, error}`.

## States that must not look empty

- A loading account bag shows "Loading your bag…".
- A failed account bag (503, network) shows "We could not load your bag … Your bag has not been
  emptied" with **Try again**. This applies in the drawer, on the bag page and at checkout.
- The same rules apply to the wishlist page, addresses and orders.

## Money

- All amounts are integer paise.
- `formatPrice` shows whole rupees without decimals and any other amount to the paisa (`₹1,299.50`).
  It never rounds.
- Unknown shipping, tax, discount and payable amounts are shown as "Not yet calculated" (checkout),
  or "Not calculated" (order history for a missing value). They are never shown as `₹0`.
- The merchandise subtotal is never described as the amount payable.

## Addresses and orders

- **Addresses** (`pages/account/AccountCommerce.jsx`):
  - List, create, edit, make default and delete through `/me/addresses`, held in page memory only.
  - Client checks are format-only and match the backend: name ≤100, mobile `[6-9]\d{9}`, lines
    ≤120, city ≤60, state enum, PIN `^[1-9]\d{5}$`, country `IN`. The server field errors are shown.
  - No postal lookup, verification or serviceability claim is made.
- **Orders**:
  - `/account/orders` (paged, exact server meta).
  - `/account/orders/:orderId` shows immutable line snapshots, server states and the totals recorded
    on the order. Nothing is re-priced from the catalogue.
  - A 404 shows "Order not found".
  - Sandbox records are labelled "Test order".
  - There are no cancellation or refund controls.

## Session lifecycle

- Every account call runs through `AuthProvider.withSession`. A 401 marks the session expired
  (Phase 19A), which changes the owner and drops all private commerce state.
- Account switching follows the same path: sign-out, then sign-in as another customer gives a new
  owner and fresh reads.

## Backend contract gaps (reported to the owner)

1. **Cart lines carry no product name, slug or image.** The account bag needs a catalogue lookup to
   show what a line is, and that depends on the Phase 19B id→slug memory (`productRefs`) or on
   wishlist summaries. A line whose slug is unknown in this browser is shown as "Piece in your bag".
   Its server price and status are still authoritative, and checkout still works.
   - **Request:** include `{slug, name, image}` in cart and quote lines, as wishlist items already
     do.
2. **There is no public product-by-id lookup**, which is the same root cause as gap 1. None was
   invented.
3. **Archived, unavailable or removed wishlist items have `product: null`.** They are listed as "no
   longer available" with a remove action, but cannot be named.
4. **Checkout delivery options do not exist yet.** `deliveryOptionId` is always `null`, and the
   quote stays `incomplete` with the shipping, tax and payment blockers.
5. **There is no endpoint to clear the account bag from the storefront design** (the API supports
   `DELETE /me/cart`). It is not exposed in the UI.

## Not implemented, by design

The following are not implemented: order placement, payment, COD, reservation, cancellation,
refunds, shipping or tax calculation, discounts, delivery options, sandbox exposure, and
order-success screens. Place Order is permanently disabled until the commercial backend is
explicitly approved.
