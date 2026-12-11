# Final commerce metadata integration and storefront stabilisation — handover

**Status: READY_FOR_REVIEW.** Not approved; owner authorisation is required. Phase 21 has not
started. Nothing was committed, pushed, merged or deployed. Place Order stays disabled and
commercial checkout stays blocked (no order, payment, reservation, shipping, tax or refund).

Date: 2026-12-11. Scope: `frontend/client/` and client tests, docs and artifacts only.
`backend/` and `frontend/admin/` were read, never modified.

## What changed

The storefront now uses the backend's additive display metadata (backend
`PHASE17_API_CONTRACT.md` § "Additive display metadata for Phase 20B" and
`COMMERCE_DISPLAY_METADATA_HANDOVER.md`). Only the fields in that contract are read. No new
endpoint and no per-item catalogue request were added.

| Field (server)                                      | Storefront use                                                                                                                      |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `data.cart.lines[].display`, `.variantDescription`  | Bag drawer and bag page: name, variant description, primary image and canonical link `/products/<slug>?variant=<variantId>`         |
| `data.wishlist.items[].display`                     | Wishlist page: saved pieces named at once (image and link when public); archived pieces listed by name, with a per-piece Remove     |
| `data.quote.lines[].display`, `.variantDescription` | Checkout Review: line problems are named from the quote itself (for example a line that became unavailable after the bag was shown) |
| `data.validation.lines[]`                           | Normalised identically, but the storefront does not call `POST /checkout/validate` (unchanged since Phase 19C)                      |

### Rules applied

- **Absent vs null.** An absent field means a legacy or mutation response: the previous
  identity is kept, or the line is named through the catalogue as before. `display: null`
  means the server has no displayable identity (draft, demonstration, missing or private). The
  storefront then shows a neutral label ("Piece in your bag", or "Piece no longer available" for
  a removed line, "A saved piece" in the wishlist). It never shows a cached name, image or link
  for it.
- **Name-only label.** An archived piece that was published before shows its name only. It has
  no link, no image and no "Move to Wishlist", and it stays unavailable.
- **Defensive normalisation** (`normalizeDisplay`). The name must be non-empty, at most 180
  characters and contain no control characters. The slug must match the public slug pattern.
  An image URL is accepted only as plain `https:` with no credentials, query or fragment;
  anything else becomes `image: null`. React escapes all text.
- **Mutations and merge receipts.** `PATCH`/`POST`/`DELETE` and merge responses keep their
  display-less payloads. `carryCartDisplay` and `carryWishlistDisplay`, applied in
  `useAccountResource`, keep the metadata of unchanged identities: the same product, and on a
  bag line the same variant. A new identity stays unnamed by the server until the next read,
  and the catalogue names it meanwhile (normally from the PDP cache, with no request). Metadata
  the response carries is never overridden. A merge re-reads the GET, as in Phase 19C.
- **No N+1.** Bag, drawer and checkout look up a catalogue product only for lines that lack a
  `display` field (`accountLookupIds`). With current backends that is none, so they make **0**
  product reads (verified live with 4 lines). On the wishlist page, identity no longer waits for
  the catalogue. The existing per-saved-piece detail read (bounded to 4 at a time, de-duplicated
  and cached) remains only for the price and the quick "Add to Bag" choice. The display contract
  carries neither, and no batch endpoint exists. It is not new: it was already there in Phase 19B/C.

### Transactional correctness (unchanged and re-verified)

- Status, unit price, available quantity, subtotal and checkout readiness come only from the
  server cart or quote. A cached catalogue price can only trigger the existing "price changed"
  note. It is never displayed as the price (unit test and live ₹ assertions).
- Exact INR paise (₹6,450, ₹8,250 and ₹1,600 asserted live). Sold-out and unavailable lines are
  excluded from the subtotal and block checkout.
- Guest merge idempotency, ownership and account switching are unchanged. Display data lives
  inside the per-customer account resource and is dropped with it. It is never written to Web
  Storage (asserted live).
- Order history still renders the immutable order snapshots (`productName`, `slug`). Display
  metadata is not used there.
- Fail-closed: an outage shows "We could not load your bag" with Try again, never an empty
  bag and never cached names (live). Place Order is disabled and **0** `/orders` requests are
  made (live).

## Changed files (all under `frontend/`)

| File                                                    | Change                                                                                                                                        |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `client/src/services/commerce/commerceApi.js`           | `normalizeDisplay`, additive fields on cart, wishlist and quote lines, `carry*Display`                                                        |
| `client/src/hooks/useAccountResource.js`                | Optional pure `reconcile(previous, next)` for mutation responses                                                                              |
| `client/src/state/BagContext.jsx`                       | Passes `carryCartDisplay`                                                                                                                     |
| `client/src/state/WishlistContext.jsx`                  | Passes `carryWishlistDisplay`                                                                                                                 |
| `client/src/services/bag/resolveAccountBag.js`          | Display-first presentation; `accountLookupIds`                                                                                                |
| `client/src/services/bag/index.js`                      | Export `accountLookupIds`                                                                                                                     |
| `client/src/components/bag/useBagActions.js`            | Catalogue lookups only for display-less lines (drawer and bag page)                                                                           |
| `client/src/pages/CheckoutPage/CheckoutPage.jsx`        | Same for checkout; Review omits the leading "·" when a line has no description                                                                |
| `client/src/hooks/useCheckoutQuote.js`                  | `compareQuote` names lines from quote display metadata                                                                                        |
| `client/src/pages/WishlistPage/WishlistPage.jsx`        | Display-first saved cards; named "no longer available" list with per-piece Remove                                                             |
| `client/src/pages/WishlistPage/WishlistPage.module.css` | `goneText`, `goneList` (existing tokens only)                                                                                                 |
| `client/src/components/commerce/Commerce.jsx`           | `ProductCard` omits the price row when no price is known (never ₹0, never a guess)                                                            |
| `client/vercel.json`                                    | SPA rewrite destination `/index` (required with `cleanUrls`), `/api` exclusion, exact private-path headers                                    |
| `client/src/tests/finalCommerceMetadata.test.jsx`       | New, 14 tests (MOCKED API)                                                                                                                    |
| `client/src/tests/finalDeploymentConfig.test.js`        | New, 5 tests (deployment configuration invariants)                                                                                            |
| `client/e2e-live/commerceDisplay.live.spec.js`          | New, 4 LIVE tests                                                                                                                             |
| `client/e2e-live/harness.mjs`                           | Test-only control routes `/catalogue/published`, `/catalogue/remove`, `/catalogue/restore` (synthetic records only, restored after each test) |
| `docs/FINAL_COMMERCE_INTEGRATION_HANDOVER.md`           | This document                                                                                                                                 |

**UI.** The approved design, tokens and components are unchanged. There are two visible
additions, both built from existing styles:

1. On the account wishlist, the existing "N saved pieces are no longer available" note now lists
   the pieces by name ("A saved piece" when the server gives no name), each with Remove.
2. A saved-piece card can appear before its price has loaded. Its price row then stays empty
   instead of showing a skeleton.

On a fresh device, account bag lines that read "Piece in your bag" in Phase 19C now show their
real names. The homepage, header, navigation, hero video and opening animation were not touched.

## API compatibility

- Additive and read-only. Write payloads are unchanged: `lineBody` sends identity and quantity
  only, and no display field is ever sent.
- Works with legacy (pre-metadata) responses. Absent fields fall back to the Phase 19C catalogue
  naming. A unit test asserts that normalised prices, statuses and totals are identical with and
  without the fields.
- The legacy wishlist `product` field is still read with unchanged semantics. It feeds
  `rememberProductRefs`.

## Deployment configuration (`client/vercel.json`)

Reconciled against Vercel's `vercel.json` documentation. Vercel serves an existing file
before applying rewrites. With `cleanUrls: true`, rewrite paths must not include `.html`.

- **Static route-specific HTML.** The build emits `<route>.html` (for example `shop.html` and
  `shop/rings.html`) and `cleanUrls` serves it at `/shop` and `/shop/rings`. Files take
  precedence over the rewrite.
- **SPA fallback.** `/((?!api/|api$|assets/).*)` → `/index`. The previous destination,
  `/index.html`, contradicted the documented `cleanUrls` rule. `/api` itself is now excluded
  as well as `/api/*`.
- **API exclusion.** No API path is ever answered with HTML. Until a proxy exists, `/api/*`
  returns Vercel's 404.
- **Security headers** (unchanged from Phase 20B) on every path: CSP (`connect-src 'self'`,
  `frame-ancestors 'none'`), `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`,
  `Permissions-Policy` and COOP. Hashed `/assets/*` are `immutable`.
- **Private routes.** `/account`, `/bag`, `/wishlist` and `/checkout` (and their subpaths) get
  `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`. The pattern is now exact, so
  `/bagels` or `/accounting` would not match. `/search`, `/design-system` and `/preview` get
  `X-Robots-Tag` (they were already `noindex` in the page metadata).
- **Same-origin API authentication.** The production session cookie is `__Host-ayra_session`
  (backend `middlewares/authentication.js`). It is host-only and Secure, so the API must be
  served from the storefront's own host.

### Reverse proxy required once backend hosting exists (not configured; no URL invented)

Add this as the **first** entry of `rewrites` in `client/vercel.json`. `<BACKEND_ORIGIN>` is
the HTTPS origin of the deployed Express API, which does not exist yet:

```json
{ "source": "/api/:path*", "destination": "https://<BACKEND_ORIGIN>/api/:path*" }
```

Backend environment for that deployment: `CLIENT_ORIGIN=https://<storefront origin>`,
`NODE_ENV=production` and `TRUST_PROXY` set to the number of proxy hops in front of Express, so
client IPs and `secure` are derived correctly. CSP `connect-src 'self'` then stays correct
because the browser only talks to the storefront origin. Do **not** call the backend origin
directly from the browser: the `__Host-` cookie would not be sent and CORS would be needed.
Verify after deploying:

1. `GET /api/v1/health` returns JSON, not HTML.
2. Sign-in sets `__Host-ayra_session`, and `/me/cart` works after a reload.
3. `/bag` carries `no-store` and `noindex`.
4. `/shop/rings` serves its static head.

### Blocker for the owner: two Vercel configs

`frontend/vercel.json` (outside this task's write scope, not modified) contains only the SPA
rewrite and none of the security or private-route headers. The storefront Vercel project's
**Root Directory must be `frontend/client`**, so that `client/vercel.json` applies. If a project
is rooted at `frontend/`, it would deploy without the headers. Its owner should remove or align
that file.

## Verification (final code, exact counts)

| Check                                                                           | Result                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client unit (Vitest, MOCKED API)                                                | **369 passed, 0 failed, 0 skipped**, 32 files (Phase 20B: 350; +14 metadata, +5 deployment config)                                                                                                                                                                                          |
| Shared unit                                                                     | **14 passed, 0 failed, 0 skipped**                                                                                                                                                                                                                                                          |
| LIVE storefront suite (real backend, disposable replica set)                    | **67 passed, 0 failed, 25 skipped** (Phase 20B: 63 / 0 / 21). The 4 new tests run in the desktop project; skips are the mobile-project duplicates of desktop-only specs                                                                                                                     |
| Consolidated mocked browser regression (`tests/e2e`)                            | **439 passed, 0 failed, 227 skipped** (666; identical to Phase 20B), isolated ports                                                                                                                                                                                                         |
| ESLint (`frontend`) / Prettier (client src, e2e-live, build, vercel.json, docs) | Clean / clean                                                                                                                                                                                                                                                                               |
| Production build                                                                | Main JS **534.92 kB / 166.09 kB gzip** (Phase 20B: 533.4 / 165.6; +0.5 kB gzip). 0 source maps. 0 files with harness or illustrative strings                                                                                                                                                |
| Accessibility and responsive (LIVE)                                             | Bag, drawer and wishlist with named, name-only and neutral pieces: no horizontal overflow at 10 widths (320–1920). axe WCAG 2.2 AA at 390, 768 and 1440: **0 violations**. The existing `commerceA11y` spec (bag, wishlist, addresses, orders, Review, outage) also passed in the run above |
| Hero video SHA-256 (before and after)                                           | Unchanged: desktop `a6ae6b3e…f1997`, mobile `3b50860e…f1184` (full values as in Phase 19C/20B). Opening animation files not touched                                                                                                                                                         |

### LIVE scenarios added (`commerceDisplay.live.spec.js`, no mocks)

1. **Fresh device.** Device A fills the bag (two variants of one ring, a necklace with length
   and clasp, and a line later sold out) and saves two pieces. Device B is a new browser
   context with empty storage and no catalogue cache. It shows:
   - real names and variant descriptions (`gold · Size 6`, `silver · Size 7`,
     `gold · 450 mm · clasp: lobster`);
   - media-origin images and canonical links;
   - the sold-out line as unavailable and excluded from the subtotal (₹6,450).

   The page makes **0** product reads. The drawer matches. Remove plus increase quantity sends
   exactly one `DELETE` and one `PATCH`, with no re-read and no product read, and the names are
   kept. The wishlist is named from metadata, with product reads at most one per saved
   available piece and no duplicates.

2. **Lifecycle.** The bag holds an archived-after-publication piece (name only: no link, image
   or Move to Wishlist), a deleted product ("Piece no longer available") and a piece returned to
   draft ("Piece in your bag"; its name never appears). The wishlist shows a named "no longer
   available" list with per-piece Remove, confirmed on the server. At Review, a stock change made
   after the bag was shown appears as "Synthetic Ring 01 (silver · Size 7): Currently
   unavailable." Total payable is "Not yet calculated", Place Order is disabled, and there are
   0 `/orders` and 0 product reads.
3. **Account switch and outage.** Customer B never sees A's names, on screen or in storage. An
   outage shows the error state without cached names, and Try again recovers.
4. **Responsive and axe**, as in the table above.

## Remaining blockers and limitations

- Commercial checkout is blocked as before (backend `COMMERCIAL_RELEASE_BLOCKERS.md`, storefront
  `STOREFRONT_PRODUCTION_READINESS.md` B1–B7 and I1–I8).
- There is no deployed backend origin. The reverse proxy above must be added when hosting exists.
  The two-config ambiguity (`frontend/vercel.json`) needs the owner.
- The Vercel behaviour is verified against the documentation and the config tests only. No Vercel
  deployment was made (not permitted). Confirm with a preview deployment and the four checks
  above.
- Wishlist prices and quick add still need one catalogue detail read per saved available piece.
  Removing them needs a backend batch summary (price range and default variant) or a
  product-by-id list endpoint, which is not invented here.
- A line added in this session is named through the catalogue (normally cached by the PDP)
  until the next `GET /me/cart`. This is intentional: there is no extra re-read after each
  mutation.
- Timings and request counts are local loopback measurements.

## Cleanup

The harness stopped its own `mongod` and removed its dbpath and `e2e-live/dist/run-*` folders.
Scratch builds and test output live only in this session's temporary directory. No other agent's
process was touched.
