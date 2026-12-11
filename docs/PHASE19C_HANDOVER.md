# Phase 19C Handover — Live Customer Commerce Integration

**Status: READY_FOR_REVIEW** (storefront, `frontend/client`).

- **Commercial checkout: BLOCKED.** Place Order stays disabled. No order, payment, reservation,
  shipping, tax, cancellation or refund is created or calculated.
- Phase 20B has **not** been started.
- Nothing has been committed, pushed, merged or deployed.
- No phase is marked APPROVED.

Date: 2026-12-11.

## Companion documents

- `PHASE19C_IMPLEMENTATION_PLAN.md`: the exact endpoint → frontend mapping.
- `CUSTOMER_COMMERCE_ARCHITECTURE.md`
- `GUEST_MERGE_INTEGRATION.md`
- `CHECKOUT_VALIDATION_INTEGRATION.md`

The client-owned docs live in `frontend/docs/`, following the Phase 19A/19B convention.

## Delivered

| Area        | Result                                                                                                                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Adapter     | `services/commerce/commerceApi.js`: every supported Phase 17 customer route, with defensive normalisation. `services/http` gains `put` and allow-listed `Idempotency-Key` headers                                                                                   |
| Account bag | The single `BagProvider` now has a server source when signed in: get, add, set quantity and remove are acknowledged by the server before the UI changes. Mutations are queued, stale responses are ignored, and the header, drawer, bag page and checkout all agree |
| Guest data  | The local guest bag and wishlist are unchanged and stay on the device while signed in. They change only through acknowledged merges                                                                                                                                 |
| Merge       | Retry-safe bag and wishlist merges: same key and payload on ambiguous failures; only acknowledged quantities leave the device; rejected lines stay; no merge on session restore                                                                                     |
| Wishlist    | Server wishlist (idempotent PUT/DELETE, optimistic hearts with rollback). "No longer available" items are listed with a remove action                                                                                                                               |
| Addresses   | List, create, edit, make default and delete (`/account/addresses`), held in memory only. Format checks only                                                                                                                                                         |
| Checkout    | Saved-address picker. At Review, the server quote shows the merchandise subtotal, per-line problems, price changes, "Not yet calculated" for delivery, tax and total, and the blockers. Place Order is disabled                                                     |
| Orders      | `/account/orders` (paged) and `/account/orders/:orderId` with immutable snapshots. Invalid or other customers' ids show "Order not found". There are no cancel or refund controls                                                                                   |
| Money       | `formatPrice` now shows exact paise (`₹1,299.50`) instead of rounding. Unknown amounts are never shown as ₹0                                                                                                                                                        |
| States      | Loading, outage and session-restore states never look like an empty bag, wishlist, address list or order list. Each has a retry                                                                                                                                     |
| Session     | Sign-out, expiry and account switching drop all private commerce state at once. Customer A's data never renders for customer B (LIVE-tested)                                                                                                                        |

### Fixed during verification

The live timings exposed a real issue: while the session was being restored, a signed-in customer
briefly saw the guest "empty" bag or wishlist. Both providers now report `loading` until the
session is known. This is covered by a unit test and by the live timings.

## Verification (final code, 2026-12-11)

| Suite                                                                         | Result                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client unit (Vitest, **MOCKED** API)                                          | **331 passed**, 29 files (Phase 19B: 311). New: `phase19cCommerce.test.jsx`, 20 tests                                                                                                                                                                            |
| Shared unit                                                                   | 14 passed                                                                                                                                                                                                                                                        |
| ESLint and Prettier (client src, e2e-live, docs, edited shared tests)         | Clean                                                                                                                                                                                                                                                            |
| **LIVE suite** (real Phase 17 backend, single-member replica set, no sandbox) | **63 passed, 0 failed, 21 skipped**: auth 18, catalogue 24, catalogue a11y 3, **commerce 16**, **commerce a11y 2**. Commerce and a11y specs run in the desktop project only (widths are set explicitly), hence the skips                                         |
| Commerce responsive and axe (LIVE)                                            | Ten widths (320–1920) with no horizontal overflow; axe WCAG 2.2 AA at 390, 768 and 1440 px with **0 violations**. Covered: account bag, wishlist, addresses (list and form), orders, order detail, checkout Review with quote, outage state                      |
| Mocked storefront and admin regression (`tests/e2e`, isolated ports)          | **439 passed, 0 failed, 227 skipped** (666). The 9 admin failures recorded in Phase 19B no longer occur                                                                                                                                                          |
| Production build                                                              | Main chunk **522.82 kB / 160.38 kB gzip** (Phase 19B: 507.66 / 157.24, so +3.1 kB gzip for the commerce adapter and providers in the layout). 18 JS chunks (Phase 19B: 16); account and checkout remain lazy                                                     |
| Mock and harness exclusion (production build)                                 | **0** files contain illustrative names or ids, "Illustrative price", `.invalid`, `/catalogue/stock`, `/orders/seed`, `commerce/outage` or `AYRA_LIVE`                                                                                                            |
| Browser storage keys in the build                                             | `ayra:bag:v2`, `ayra:wishlist:v2`, `ayra:product-refs:v1`, `ayra:recently-viewed:v1`, the legacy `ayra:bag:v1` migration, and the new `ayra:commerce-merge:v1` (sessionStorage: customer public id, key, identity and quantity only; removed on acknowledgement) |
| Hero checksums (SHA-256), before and after                                    | Unchanged. Desktop `a6ae6b3eb6820c14fc75fb393b65fe0f7c35d21836e37b76b7cb3b597ddf1997`, mobile `3b50860efa26d744e9e5039867010f68b95bfe916bbcf2ee48747b4fe75f1184`                                                                                                 |
| Cleanup                                                                       | After the final runs: 0 owned `mongod`, harness or preview processes; 0 `ayra-live-mongo-*` dbpaths; 0 `e2e-live/dist/run-*` folders                                                                                                                             |

### LIVE commerce scenarios covered

These are real backend tests with no mocks, in `commerce.live.spec.js` and
`commerceA11y.live.spec.js`.

1. A signed-in add on the product page creates a server bag line, and the device bag stays empty.
2. A quantity increase is reflected server-side and survives a reload.
3. Removing a line empties the server bag.
4. Server price label and subtotal (exact paise).
5. The account bag follows the customer to a second browser context (device).
6. After sign-out, no private lines remain on screen or in storage.
7. Account switch: customer B sees neither A's bag nor A's wishlist.
8. A commerce outage (503) shows "We could not load your bag … has not been emptied", never an
   empty bag, on the bag page and at checkout.
9. Recovery after an outage via Try again.
10. A server price change is reflected after reload, including a non-whole-rupee amount (₹3,931.50).
11. A stock reduction shows "Only 1 available", disables checkout, and "Reduce to 1" re-enables it.
12. A disabled variant (saleEnabled false) makes the line unavailable; it is excluded from the
    subtotal and blocks checkout.
13. Guest bag merge on sign-in: accepted lines move to the account.
14. A server-rejected line stays on the device, and the notice says so.
15. No merge on a session-restoring reload.
16. A lost merge acknowledgement (the browser aborted the response after the server applied it) is
    retried with the **same Idempotency-Key** and payload, and quantities are not doubled.
17. Guest wishlist merge.
18. Account wishlist save and remove on the server.
19. The account wishlist persists across devices.
20. Address client validation.
21. Address create, where the first address becomes the default.
22. A second address made default.
23. Address edit.
24. Address delete.
25. Addresses survive a reload and never reach Web Storage.
26. Checkout with a saved address (prefill).
27. Review quote: server subtotal, "Not yet calculated" ×3 and the blockers.
28. Place Order disabled, with **zero** `/orders` requests and no ₹0 shown.
29. Contact and address details are not in storage after checkout.
30. Guest checkout quote reports a price change made after the bag was viewed (₹1,150 → ₹1,180).
31. The backend refuses `POST /orders` without a sandbox policy.
32. Order history shows the owner's synthetic order.
33. Order detail shows the snapshot price (₹1,200) after the catalogue price changed to ₹1,500;
    it is never re-priced.
34. Another customer gets an empty history and "Order not found" for the owner's order URL.
35. An expired session (clock + 25 h) drops private bag lines; no session cookie remains.
36. The header bag count follows the account bag.

Also covered: responsive layout at ten widths and axe at three widths for all signed-in commerce
surfaces and the outage state.

### Mock vs live

- **Unit tests** use the MOCKED API (`src/tests/mockApi.js`): adapter shapes, header allow-list,
  acknowledgement maths, retry with the same key, refusal handling, no merge on restore, outage
  and restore states, quote display, and address forms. They are **not** live verification.
- **The live suites** above use the real backend.
- **Shared mocked suites**: `tests/e2e/fixtures.js` now answers signed-in `/me/*` reads as empty
  (storefront origin only), and `phase12.spec.js` mocks the quote. These are MOCKED.

## Performance (local loopback, median of 5; not a real-world claim)

`artifacts/phase19c/perf.json`, desktop 1440×900, signed-in customer, cold context:

| Measure                                                   | Median | API requests |
| --------------------------------------------------------- | ------ | ------------ |
| Account bag page                                          | 77 ms  | 4            |
| Account wishlist page                                     | 75 ms  | 3            |
| Addresses page                                            | 76 ms  | 4            |
| Orders page                                               | 76 ms  | 4            |
| Quantity change round trip (warm, server-acknowledged)    | 115 ms | —            |
| Listing `/shop/rings` signed in (Phase 19B guest: 102 ms) | 75 ms  | 4            |
| Product page signed in (Phase 19B guest: 159 ms)          | 80 ms  | 5            |

- There is no regression against the Phase 19B catalogue timings. Signed-in pages add one
  `/me/cart` and one `/me/wishlist` read per load, deduplicated per customer.
- There is no polling.
- The quote is requested once per distinct review body.

## Artifacts (gitignored)

`frontend/artifacts/phase19c/` contains:

- **Screenshots:** 20, from desktop and mobile:
  - guest bag
  - merge notice
  - account bag
  - outage
  - address form and list
  - checkout with a saved address
  - Review quote
  - orders
  - order detail
- **Recordings:** 8 webm, covering the merge, the bag/outage/recovery flow, and addresses →
  checkout → orders.
- **Timings:** `perf.json`.

Only synthetic `*.test` customers are used; password fields are masked.

## Harness changes (`client/e2e-live`)

- `harness.mjs`: the disposable `mongod` runs as a **single-member replica set** with Phase 17
  commerce indexes and the catalogue control document. `commerceWrites` is gated on
  `checkCommerceStorage()`, and **no `commerceSandbox` is passed**. New loopback control routes:
  - `/customer`: a verified synthetic customer on the `.test` domain.
  - `/catalogue/price`, `/catalogue/variant`: changes to synthetic `SYN-` variants only.
  - `/commerce/outage`: 503 simulation.
  - `/orders/seed`: one sandbox-flagged synthetic order with a UUID id, written directly **for
    read verification only**.
- Ports, database names and build folders remain unique per run, and cleanup runs on every exit
  path (as in Phase 19B).
- `PHASE19C_CAPTURE=1` runs `capture19c.spec.js` (captures and timings).

## Backend contract gaps (owner action requested)

1. **Cart and quote lines have no `slug`, `name` or `image`.** The storefront names account bag
   lines through the catalogue (Phase 19B `productRefs`, plus wishlist summaries); an unknown line
   is shown as "Piece in your bag". **Request:** add a display summary to cart and quote lines.
2. **Wishlist items that are archived, unavailable or removed have `product: null`**, so they
   cannot be named.
3. **There is no public product-by-id endpoint** (same root cause; none was invented).
4. **Delivery options do not exist.** `deliveryOptionId` is always `null` and quotes stay
   `incomplete`.
5. **Order and address ids must be UUIDs.** The storefront now treats a malformed order id as not
   found without requesting it.

No workaround that weakens security or accuracy was implemented.

## Shared-file coordination

- **Edited**, storefront-scoped and MOCKED:
  - `tests/e2e/fixtures.js`: empty `/me/*` GETs for the storefront origin only.
  - `tests/e2e/phase12.spec.js`: quote mocked; asserts the only non-GET request is the quote.
- A note for Antigravity is in the shared session notes (`phase19c-shared-test-changes.md`).
- **Not touched:** `admin.spec.js`, `frontend/admin`, `backend/`, shared configuration,
  dependencies and phase trackers.
- **Consolidated regression: green** (439/0/227) on isolated ports.

## Remaining limitations

- Account bag line names depend on gap 1.
- The merge record keeps the customer's public id in sessionStorage, so a pending operation can
  never be sent for another customer. It contains no other personal data.
- An account bag is not cleared from the UI (the design has no "clear bag" control).
- Order history in production is empty until commercial ordering is approved. The UI was
  verified with a synthetic sandbox record.
- Timings are local loopback measurements only.

## Design and protection

- The approved colours and fonts are unchanged. The new UI reuses existing tokens and components.
- No redesign was made to the homepage, header, navigation, product cards, carousels, gallery,
  opening animation, hero video or footer.
- The hero checksums are unchanged.
