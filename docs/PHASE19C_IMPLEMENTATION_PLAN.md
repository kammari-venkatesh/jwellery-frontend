# Phase 19C — Implementation Plan (live customer commerce)

Scope: storefront (`frontend/client`) integration of the Phase 17 customer commerce API.

- Commercial order placement, payment, shipping, tax, cancellation and refunds stay **blocked**.
- No backend or admin files change.
- Documents follow the existing client-owned convention, `frontend/docs/` (as Phases 19A and 19B
  did).

Sources audited (2026-12-11):

- `backend/docs/PHASE17_API_CONTRACT.md` and `PHASE17_HANDOVER.md`
- `backend/src/routes/v1/commerce.routes.js`
- `validation/commerce.js`
- `services/commerce/{customer,orders,lineDetails,storage}.js`
- `services/catalogue/cartValidation.js`

## 1. Endpoint → frontend mapping (exact)

All paths are under `/api/v1`, using the Phase 19A same-origin cookie client. Mutations carry the
browser's `Origin`, and every private response is `no-store`. `/me/*` needs a customer session and
prepared commerce storage; otherwise it returns `503 SERVICE_UNAVAILABLE`, which is shown as an
unavailable state, never as empty.

| Endpoint                                                    | Request (exact)                                                                                                                                                                    | Response used                                                                                                                                                                                                                                                                     | Frontend owner                                                                               |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `GET /me/cart`                                              | —                                                                                                                                                                                  | `data.cart { revision, lines[{productId, variantId, quantity, status, unitPricePaise, availableQuantity}], valid, merchandiseSubtotalPaise, currency, limits{lineQuantity, lineCount} }`                                                                                          | `BagProvider` (account mode)                                                                 |
| `POST /me/cart/items`                                       | `{ productId, variantId, quantity }` (adds to the line)                                                                                                                            | `data.cart`                                                                                                                                                                                                                                                                       | Product page / wishlist add                                                                  |
| `PATCH /me/cart/items/:variantId`                           | `{ quantity }` (replace, 1–10)                                                                                                                                                     | `data.cart`                                                                                                                                                                                                                                                                       | Bag quantity stepper                                                                         |
| `DELETE /me/cart/items/:variantId`                          | —                                                                                                                                                                                  | `data.cart`                                                                                                                                                                                                                                                                       | Bag remove / move to wishlist                                                                |
| `DELETE /me/cart`                                           | —                                                                                                                                                                                  | `data.cart`                                                                                                                                                                                                                                                                       | Not exposed: no "clear bag" control exists in the design                                     |
| `POST /me/cart/merge` + `Idempotency-Key`                   | `{ lines: [{ productId, variantId, quantity }] }` (≤ 50)                                                                                                                           | `data.cart` + `acknowledgements[{ productId\|null, variantId, requestedQuantity, acceptedQuantity, status: accepted\|adjusted\|rejected, reason }]`                                                                                                                               | Guest merge after sign-in                                                                    |
| `GET /me/wishlist`                                          | —                                                                                                                                                                                  | `data.wishlist { revision, items[{ productId, addedAt, status: available\|sold-out\|unavailable\|archived\|removed, product{id, slug, name}\|null }], limit }`                                                                                                                    | `WishlistProvider` (account mode)                                                            |
| `PUT` / `DELETE /me/wishlist/items/:productId`              | —                                                                                                                                                                                  | `data.wishlist` (idempotent set)                                                                                                                                                                                                                                                  | Hearts, product page, Quick View, wishlist page                                              |
| `POST /me/wishlist/merge` + `Idempotency-Key`               | `{ productIds: [...] }` (≤ 200)                                                                                                                                                    | `data.wishlist` + `acknowledgements[{ productId, status: accepted\|already-present\|rejected, reason }]`                                                                                                                                                                          | Guest merge after sign-in                                                                    |
| `GET /me/addresses`                                         | —                                                                                                                                                                                  | `data { addresses[{ id, fullName, mobile(+91…), line1, line2, city, state, pinCode, country, isDefault }], revision }`                                                                                                                                                            | Account → Addresses, checkout                                                                |
| `POST /me/addresses`                                        | `{ fullName, mobile, line1, line2?, city, state, pinCode, country: 'IN', isDefault? }`                                                                                             | 201 `data { addresses, revision }`                                                                                                                                                                                                                                                | Address form                                                                                 |
| `PATCH /me/addresses/:id`                                   | partial of the above (an omitted field is kept; `line2: null` clears it)                                                                                                           | `data { addresses, revision }`                                                                                                                                                                                                                                                    | Edit / make default                                                                          |
| `DELETE /me/addresses/:id`                                  | —                                                                                                                                                                                  | `data { addresses, revision }`                                                                                                                                                                                                                                                    | Remove                                                                                       |
| `POST /checkout/quote`                                      | `{ version: 1, lines[{productId, variantId, quantity}], contact{fullName, email, mobile}, deliveryAddress{line1, line2?, city, state, pinCode, country}, deliveryOptionId: null }` | `data.quote { version, status: invalid\|incomplete, quoteId: null, expiresAt: null, totals{merchandiseSubtotalPaise, shippingPaise:null, taxPaise:null, discountPaise:null, payablePaise:null, currency}, lines[…status, unitPricePaise, availableQuantity], valid, blockers[] }` | Checkout review (fresh validation, guest or customer)                                        |
| `POST /checkout/validate`                                   | same body                                                                                                                                                                          | `data.validation` (lines, valid, subtotal)                                                                                                                                                                                                                                        | Not used: the quote returns the same line validation plus totals and blockers in one request |
| `GET /me/orders?page&pageSize`                              | —                                                                                                                                                                                  | `data.items[{ id, placedAt, orderState, paymentState, fulfilmentState, refundState, totals, sandbox }]`, `meta{page, pageSize, totalItems, totalPages, hasNextPage}`                                                                                                              | Account → Orders                                                                             |
| `GET /me/orders/:id`                                        | —                                                                                                                                                                                  | `data.order` (summary + `lines` snapshots, `shipment`, `contact`, `deliveryAddress`)                                                                                                                                                                                              | Account → Order detail                                                                       |
| `POST /orders`, `/orders/:id/payment`, cancellation, refund | —                                                                                                                                                                                  | **Not called.** Commercial placement is blocked (503 in production); sandbox is never exposed                                                                                                                                                                                     | Place Order stays disabled                                                                   |
| `GET /orders/:id` (guest bearer)                            | —                                                                                                                                                                                  | **Not used.** Guest tokens come only from payable sandbox quotes, which do not exist in production                                                                                                                                                                                | —                                                                                            |

Statuses:

| Source                       | Values                                                                                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Line status (cart and quote) | `available`, `quantity-unavailable` (some stock, less than requested), `unavailable` (sold out, disabled variant, or inactive/archived/demonstration product), `removed` (unknown or mismatched identity) |
| Cart merge reasons           | `variant-product-mismatch`, `bag-capacity`, `invalid-variant`, `unavailable`, `stock-limit`, `quantity-limit`                                                                                             |
| Wishlist merge reasons       | the product status, or `wishlist-capacity`                                                                                                                                                                |

Error mapping:

| Response                | Meaning                                |
| ----------------------- | -------------------------------------- |
| 400 `VALIDATION_ERROR`  | Field errors                           |
| 401                     | Session ended: Phase 19A `markExpired` |
| 404                     | Missing or not owned                   |
| 409 `COMMERCE_CONFLICT` | Limit, stock or idempotency conflict   |
| 503                     | Unavailable                            |

## 2. State ownership

- **Guest:** the existing validated local bag (`ayra:bag:v2`) and wishlist (`ayra:wishlist:v2`),
  unchanged. Catalogue resolution is labelled as current catalogue prices, never authoritative.
- **Signed-in customer:** the server bag and wishlist are the only displayed source.
  - Held in memory, keyed by customer id, and dropped on sign-out, expiry or account switch.
  - Never written to Web Storage.
  - Never copied into the guest store.
- Guest device data is kept while signed in, and is touched only by acknowledged merges.

## 3. Merge (retry-safe)

- **When:** only after an in-tab sign-in (an explicit authenticated action), or to resume a merge
  that was interrupted in this tab session. Session restores and other tabs never start a new
  merge, so no loops.
- **Request:** canonical identity and quantity only, with a random `Idempotency-Key`. The pending
  operation `{customerId, key, payload, snapshot}` is kept in **sessionStorage** (no prices or
  personal data) until it is acknowledged. A network failure, timeout or 5xx retries with the
  **same key and payload**; a 409 idempotency conflict drops the record and re-reads.
- **On acknowledgement:**
  - Subtract `acceptedQuantity` only from guest lines that are unchanged since the snapshot.
    Rejected lines and concurrently changed lines are kept.
  - Wishlist `accepted` and `already-present` remove the guest save; `rejected` keeps it.
  - Render the returned canonical state, then re-read if the revision predates current state.
  - A concise notice explains adjusted and rejected entries.

## 4. Checkout

- The existing four steps are kept.
- Signed-in customers can pick a saved address (prefilled in memory only) or enter one.
- On reaching Review, a fresh `POST /checkout/quote` is made (the cache is never the authority).
  It shows:
  - per-line status
  - price changes against what the bag showed
  - the merchandise subtotal from the server
  - delivery, tax and total as "Not yet calculated"
  - the blocker explanation
- Place Order stays disabled, with no payment selectors, no success screen and no sandbox calls.

## 5. Order history

`GET /me/orders` with exact pagination, and `GET /me/orders/:id` with immutable line snapshots and
server states. Empty only after a successful read; an error shows retry. No cancellation or refund
controls. In production no orders can exist yet; the harness inserts one synthetic order record
directly, for read verification only.

## 6. Verification

- MOCKED unit tests for the adapter, merge maths, providers and checkout mapping.
- LIVE harness extended to a **single-member replica set** with commerce indexes and
  `commerceWrites` enabled, and **no sandbox policy**, so placement returns 503 as in production.
  It adds synthetic customers and the 36 required scenarios.
- Responsive checks at ten widths, axe, the mocked regression, the production audit, and
  checksums.
