# Product Detail Architecture — Phase 10

Last updated: **2026-12-11** · Status: **READY_FOR_REVIEW** (not approved)

All products, variants, prices, availability and SKUs are **demonstration fixtures**. Nothing here
is verified inventory, purity, certification, sizing or pricing. The frontend price is
illustrative; the server will re-price and validate everything at checkout (Phase 17).

---

## 1. Routing

| Route                                 | Renders                                                                |
| ------------------------------------- | ---------------------------------------------------------------------- |
| `/products/:slug`                     | `pages/ProductDetailPage` (lazy chunk)                                 |
| `/products/:slug?variant=<variantId>` | Same page with that exact variant selected                             |
| `/products/<unknown>`                 | `ProductNotFound` (URL kept; links to /shop, categories, search, home) |
| `/products/a/b`, `/products`          | Storefront `NotFoundPage` (404)                                        |

- The existing convention was kept: every product link already pointed at `/products/<slug>`
  (`product.href` in `catalogue.js`, ProductCard, Quick View "View product details", the search
  overlay and `searchCatalogue.js`). The slug equals the stable product id (`demo-ring-01`).
  `productPath(product)` in `services/product` builds it for new code.
- `products/*` was removed from `PREVIEW_PATHS`; PreviewPage no longer has a product branch.
- **Direct URL / refresh:** the slug is resolved synchronously from the catalogue on every load.
- **Back/forward:** selection changes write `?variant=` with `replace` (no history spam); a
  different `?variant=` arriving through history is applied.
- **Invalid `?variant=`** is dropped from the URL; the product stays, nothing is substituted.

### Internal navigation (stabilization)

- **ProductCard** renders its title link through a small router-aware `CardLink`
  (`components/commerce/Commerce.jsx`): in-app paths (`/…`) become a React Router `<Link>`. That is
  still a real `<a href="/products/…">`, so new tab, middle/modifier-click, copy link and
  keyboard Enter behave natively, while a plain click navigates client-side with no document
  reload. Outside a router (isolated unit renders) or for external/hash targets it falls back to a
  plain `<a>`. The card markup, classes, stretched-link `::after`, image hover and animation are
  unchanged; wishlist and Quick View stay sibling buttons (no nested interactive elements), so
  they never trigger navigation.
- That one change covers homepage carousels and editorial features, category/collection/search
  grids, related and recently viewed shelves (all ProductCard). The search overlay results and
  Quick View "View product details" already used router links.
- **Scroll:** `StorefrontLayout` mounts React Router `<ScrollRestoration />`. PUSH navigation lands
  at the top; back/forward restores the saved position (e.g. a filtered, scrolled listing after a
  product page). Phase 09 filter/sort updates and PDP variant updates already pass
  `preventScrollReset`, so they do not jump. The PDP's own scroll-to-top effect was removed in
  favour of this single mechanism.
- **State:** the wishlist and bag providers stay mounted across in-app navigation (same document).
- **Opening:** never replays on internal navigation — `decideOpening` checks the document's
  _landing_ path (Navigation Timing) plus the session flag, so going home in-app after landing on a
  product page shows no opening. Covered by `tests/e2e/phase10.navigation.spec.js`.

## 2. Route-level code splitting

The PDP route uses React Router `lazy` with a sized `ProductDetailSkeleton` as
`hydrateFallbackElement` (direct first visit). During in-app navigation the current page stays
until the chunk arrives (no spinner flash).

**How to read these numbers (use the same definitions in every phase comparison).** Sizes are
Vite's build report: kB = 1,000 bytes, minified; gzip as Vite reports it (a `gzip -9` of the same
file is ~1% smaller). Source maps are excluded.

- **Main entry chunk** = `assets/index-*.js`, the only `<script>` in `index.html`. There is no
  separate vendor or "shared application" chunk: Vite emits one non-lazy JS file containing
  React, React Router, GSAP and all eagerly imported app code (header, homepage, Phase 09
  listings, bag/wishlist state). So "main entry" and "shared application JS" are the same file.
- **Lazy chunks** download only when needed: `OpeningOverlay-*.js` (only when the opening
  actually plays: first homepage landing of a session) and `ProductDetailPage-*.js` (+ its CSS)
  on the first product page view.
- **Homepage JS** = main entry, plus OpeningOverlay on a session's first landing.
- **Product page JS** = main entry + the PDP chunk (OpeningOverlay never loads there).
- The figure "+3.83 KB" in earlier reports is the **growth** of the main entry in Phase 10
  (492.41 → 496.24 KB), not the size of an entry chunk.

| Build                                      | Main entry JS           | Main CSS       | PDP chunk JS  | PDP chunk CSS | OpeningOverlay JS |
| ------------------------------------------ | ----------------------- | -------------- | ------------- | ------------- | ----------------- |
| Phase 09 baseline (re-measured on 51fe59d) | 492.41 KB / 149.27 gzip | 146.68 / 23.08 | —             | —             | 78.63 / 30.69     |
| Phase 10 (first review)                    | 496.24 KB / 150.58 gzip | 147.57 / 23.27 | 41.18 / 13.09 | 18.76 / 3.84  | 78.63 / 30.69     |
| Phase 10 stabilization (current)           | 499.67 KB / 151.64 gzip | 147.57 / 23.27 | 41.64 / 13.24 | 18.87 / 3.86  | 78.63 / 30.70     |

| Total JS a page needs (current) | Raw       | gzip      |
| ------------------------------- | --------- | --------- |
| Homepage, opening already seen  | 499.67 KB | 151.64 KB |
| Homepage, opening plays         | 578.30 KB | 182.34 KB |
| Listing pages (`/shop/…`)       | 499.67 KB | 151.64 KB |
| Product page                    | 541.31 KB | 164.88 KB |

Phase 10 grew the main entry by +3.83 KB raw / +1.31 KB gzip (shared bag store + provider, header
count, lazy route definition and skeleton, fullscreen overlay placement). The stabilization added
+3.43 KB raw / +1.06 KB gzip (React Router `ScrollRestoration` and the router-aware card link
used on every page). Everything PDP-specific (gallery, viewer, variants, size guide, accordions,
related/recent, product fixtures, material attributes and services) is in the lazy chunk, which
the homepage and listings never download.

**Listing route split — evaluated, deferred.** A trial build with the Phase 09 listing routes
lazy measured main JS 458.66 KB / 140.51 KB gzip (−37.58 KB raw / −10.07 KB gzip) plus a
32.83 KB listing chunk, a 5.34 KB shared catalogue chunk and 13.04 KB of CSS. It was reverted
because Phase 09 deliberately mounts these routes synchronously so mega-menu and drawer
navigation resolve instantly (CATALOGUE_ARCHITECTURE.md §1), Phase 09 is still awaiting review,
and the change would alter its navigation timing. Recommended for Phase 20 with idle-time
prefetch of the listing chunk.

## 3. Data: variants (`data/mock/productDetails.js`)

`catalogue.js` is unchanged (24 products, IDs, slugs, homepage flags, filter fields). The new
module adds per-product definitions expanded by `buildVariants()`:

```js
{
  id: 'demo-ring-01--rose-gold--12',   // stable: product id + option value slugs
  sku: 'AYR-R01-RG-12',                // demonstration SKU
  productId: 'demo-ring-01',
  options: { metal: 'rose-gold', size: '12' },
  price: 18500000,                      // integer paise (catalogue price + adjustments)
  available: true,
  imageRefs: [],                        // gallery indexes that actually show this variant
}
```

- Option axes are data-driven: `metal` (swatches), `size` with a `sizeSystem`
  (`ring-in`, `necklace-cm`, `bracelet-cm`, `bangle-letter`, `hoop`) and `finish` (chips).
  Option counts follow each card's existing `variantNote` ("3 finishes", "2 lengths"…).
- Products without options get one implicit `<id>--standard` variant, so every bag line has a
  variant id.
- The catalogue `price` stays the lowest variant price (unit-tested for all 24), so cards and
  the PDP agree. Demonstration adjustments: white gold +₹3,000–4,000 on some pieces, longer
  lengths/hoops cost more. Demonstration unavailability: e.g. Aurelia Rose Gold sizes 17–18,
  White Gold size 10; Iris studs in White Gold; Lyra 45 cm; Celine bangle L. Riviera bracelet and
  Talia chain are unavailable as products (catalogue `available: false`).
- `gallery` records each catalogue photograph's role (primary/worn/lifestyle/detail) and subject:
  `this-piece` or `illustrative` (borrowed from another piece; see PHOTOGRAPHY_BACKLOG.md §5).

## 4. Variant resolution, pricing and availability (`services/product/variantResolution.js`)

Pure functions over `(detail, selection)`:

- `initialSelection` — valid `?variant=` deep link, else the clear default rule: the metal the
  catalogue lists the piece in. **Sizes are never preselected.**
- `getOptionValueState` — `{ exists, available }` for a value given the other current choices.
  Unavailable sizes are disabled; unavailable metals stay selectable (struck through, named
  "unavailable") so the size can be changed afterwards.
- `getPriceDisplay` — `exact` when all still-matching variants share a price, otherwise `from`
  the lowest. Integer paise end to end; formatted by the catalogue's `formatPrice`.
- `getPurchaseState` — `product-unavailable` · `incomplete` (+ missing options) ·
  `unavailable` (combination) · `available` (+ the resolved variant). Selections are kept as
  chosen; nothing is silently substituted.
- `getGalleryForSelection` — a metal without its own photography shows the product gallery with
  "Shown in Yellow Gold. Photography in Rose Gold is being prepared." (no tinted fakes).

`hooks/useProductSelection.js` owns the selection state and the `?variant=` synchronisation.

## 5. Gallery and viewer

- `ProductGallery` (reusable, product-agnostic): one native scroll-snap track for every
  viewport (touch swipe, trackpad, arrow keys on the carousel region, prev/next buttons from
  768px, thumbnail rail on desktop / row on tablet, hairline progress + counter on phones). No
  autoplay. Reserved 4:5 frame, `object-fit: contain` (no cropping), first image
  `fetchpriority="high"` and eager, others lazy. Duplicate photographs are removed. Failed
  images become a labelled "Image unavailable" panel. Illustrative photographs carry a caption.
- Desktop: the photograph's width follows the height available below the header, so the whole
  piece is visible without scrolling.
- `ProductImageViewer` uses the shared `OverlayLayer` with a new additive `fullscreen` placement
  (focus trap and restore, Escape, inert page, scroll lock, fade-only transition). Arrow keys and
  swipes change images. **Zoom is offered only when the photograph has ≥1.2× more pixels than
  shown**, and shows it at its true pixel size (native scrolling to pan); otherwise the viewer
  states "Shown at full photograph resolution". Current photographs are 720–1080 px wide, so
  zoom typically appears on phones and not on large desktops.

## 6. Bag interface (Phase 11 builds on this)

`state/bagStore.js` (pure functions + `useBag`) and `state/BagContext.jsx` (provider in
`StorefrontLayout`, beside the wishlist). _Superseded in Phase 11: localStorage `ayra:bag:v2`, see `BAG_WISHLIST_ARCHITECTURE.md`._ Phase 10 sessionStorage key `ayra:bag:v1` (per tab, same
contract as the wishlist).

| Member                                                                | Behaviour                                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `lines`                                                               | `[{ productId, variantId, options, quantity, addedAt }]` — identity only, no prices or names      |
| `count`                                                               | Sum of quantities (header badge: "Bag, N items")                                                  |
| `addItem(item)`                                                       | Returns `{ status: 'added' \| 'incremented' \| 'limit' \| 'invalid', line, count }` synchronously |
| `removeItem(variantId)`, `updateQuantity(variantId, n)`, `clearBag()` | For the Phase 11 bag page                                                                         |

Quantity policy: one line per variant; repeats increase that line up to 10
(`MAX_LINE_QUANTITY`); different variants stay separate lines; at most 50 lines. Stored data is
parsed defensively (malformed lines dropped, duplicates merged). Display data (name, price,
image) must be resolved from the catalogue by id at render time. The PDP confirmation is built
from `addItem`'s actual result only.

**Stabilization review (2026-12-11).**

| Requirement                   | Status                                                                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Line identity                 | `productId` + `variantId` (variant ids embed the product id, e.g. `demo-ring-01--yellow-gold--12`); lines keyed by `variantId`          |
| Repeat adds                   | Same variant increments that line up to 10, then `limit` (no change)                                                                    |
| Different variants            | Separate lines (unit + browser tested)                                                                                                  |
| Unavailable variant / product | Add to Bag disabled and `handleAdd` returns unless `purchaseState.status === 'available'` (unit + browser tested)                       |
| Missing required option       | Inline validation, focus moves to the option, nothing added (unit + browser tested)                                                     |
| Header count                  | `useOptionalBag().count` → "Bag, N items" (unit + browser tested)                                                                       |
| In-app navigation             | Same provider instance; count kept across client-side navigation (browser tested)                                                       |
| Refresh                       | sessionStorage `ayra:bag:v1`, per tab — survives refresh, not a new tab or a closed tab (documented contract)                           |
| Corrupted storage             | Invalid JSON → empty bag; non-string ids, null options, non-integer or out-of-range quantities dropped; duplicates merged (unit tested) |
| Duplicate stores              | One store (`bagStore.js`) and one provider (`StorefrontLayout`)                                                                         |
| Orders / payments             | None: no network calls, no order or payment objects                                                                                     |

**Remaining for Phase 11 (not built here):** the bag page itself; resolving each line to name,
image, current price and availability through `services/product` (`getProductDetailById` +
`findVariantById`); dropping or flagging lines whose product/variant no longer exists or is now
unavailable (the store validates shape, not catalogue membership, so the header can count such
lines until then); quantity stepper and remove using `updateQuantity` / `removeItem`; empty-bag
state; subtotal from current catalogue prices labelled illustrative; deciding whether the bag
should move to localStorage or an account (contract change, bump the key to `v2`); server
re-pricing and validation at checkout (Phase 17).

## 7. Wishlist integration

The PDP "Save" toggle, related and recently viewed cards use the existing
`useWishlist()` (`state/WishlistContext.jsx`, sessionStorage `storefront:wishlist:v1`), so state
is shared with the homepage, listings, search and Quick View, survives refresh, and exposes
`aria-pressed`. No second wishlist store was created.

## 8. Related products and recently viewed

- `selectRelatedProducts(current, products, 4)` scores: shared collection ×4, complementary
  category +3 (rings↔earrings/bracelets, earrings↔necklaces/rings, necklaces↔earrings/bracelets,
  bracelets↔rings/necklaces), same metal +2, shared tag +1. Excludes the current piece,
  unavailable pieces, duplicates and zero scores; ties break on `featuredRank`, then id. Shown as
  "PERFECTLY PAIRED / Complete the Look." with the unchanged ProductCard.
- Recently viewed: product IDs only in sessionStorage `ayra:recently-viewed:v1`, most recent
  first, deduplicated, capped at 8 (4 shown), invalid/unknown IDs ignored, storage failures
  degrade to empty, current piece excluded, section hidden when empty. No PII, no analytics.

## 9. Page composition and accessibility

`ProductDetailPage` → breadcrumbs (Home / Category / Name, from `categorySlug`) → gallery
(57%) + information (43%) → related → recently viewed → viewer → mobile purchase bar.
Information order (also the mobile reading order): eyebrow (collection · subcategory), Marcellus
`h1`, material summary, Inter price with "Illustrative price", description, metal swatches,
size/length/finish chips with Size guide, availability, Add to Bag + Save, assistance link,
accordions (`h2`: Product Details, Materials & Craftsmanship, Size & Fit, Delivery & Returns,
Jewellery Care — demo-honest copy and links to the existing preview pages only).

- Desktop columns are `position: sticky` below the header; `useStickyColumn` gives a column taller
  than the viewport a negative top so it scrolls with the page first — no inner scroll areas.
- Mobile purchase bar (< 1024px): appears once the purchase controls are entirely above the
  viewport (IntersectionObserver with a root extended downwards so fast jumps register), hides
  over the footer, is `inert` when hidden, sits below modals (z-index), reserves
  `scroll-padding-bottom` while visible, and respects safe areas. Its Add to Bag runs the same
  validation (scroll to the size group, inline message, focus the first size).
- Validation: inline `role="alert"` message tied to the fieldset (`aria-describedby`,
  `aria-invalid`), focus moves to the first available size; no browser alerts.
- Price changes are announced politely; the first render is not. Option groups are native radio
  fieldsets (arrow keys, one tab stop). Swatch selection = ring outline + visible label; unavailable
  = strike line + "(unavailable)" in the name.
- Metadata: product `<title>`, `<meta name="description">`, `<link rel="canonical">` (prep; the
  site stays `noindex` pre-launch). **No Product structured data** until Phase 20.

## 10. Motion

Gallery slide: native smooth scroll (≈350–500 ms, instant under reduced motion); thumbnails and
variant chips 180 ms (`--duration-micro`); accordion 350 ms (existing); viewer fade 450 ms
(`--duration-overlay`); sticky bar 300 ms; Add to Bag confirmation 300 ms. Opacity/transform
only, all disabled under reduced motion; no page-open animation, no interaction is delayed.

## 11. Performance (local production preview, Chromium, not field data)

`vite preview` of the Phase 10 build (port 4180) vs the Phase 09 baseline build (port 4181),
sessions with the opening already seen.

| Route                             | Viewport | LCP (img) | CLS    | Long tasks / TBT | JS       | CSS     | Images   | Total     |
| --------------------------------- | -------- | --------- | ------ | ---------------- | -------- | ------- | -------- | --------- |
| `/products/demo-ring-01`          | 1440×900 | 172 ms    | 0.0003 | 0 / 0 ms         | 159.2 KB | 27.2 KB | 529.2 KB | 848.4 KB  |
| `/products/demo-ring-01`          | 390×844  | 132 ms    | 0      | 0 / 0 ms         | 159.2 KB | 27.2 KB | 529.2 KB | 848.4 KB  |
| `/products/demo-necklace-02`      | 1440×900 | 144 ms    | 0.0003 | 0 / 0 ms         | 159.2 KB | 27.2 KB | 703.4 KB | 1022.6 KB |
| `/shop/rings` (Phase 10)          | 1440×900 | 108 ms    | 0.0011 | 0 / 0 ms         | 146.2 KB | 23.0 KB | 576.1 KB | 842.6 KB  |
| `/shop/rings` (Phase 09 baseline) | 1440×900 | 144 ms    | 0.0009 | 0 / 0 ms         | 144.9 KB | 22.9 KB | 576.1 KB | 841.2 KB  |

Transferred sizes are compressed bytes. Variant interaction (click White Gold → price and
availability repainted, two frames): 8.2 ms desktop, 15.2 ms at 390 px. Image transfer on the
PDP is mostly the lazily loaded related/recent cards once Chromium's lazy-load distance reaches
them; the gallery itself is two photographs (~122 KB for Aurelia).

## 12. Future backend integration

- Replace `getProductDetailBySlug` / `getProductById` / `listProducts` with API calls
  (`/api/v1/products/:slug`) returning the same detail shape (options, variants, gallery); the
  page and components do not change. Move related selection server-side if desired.
- Variants: server-owned IDs and SKUs, real inventory per variant, real images per variant
  (`imageRefs`), verified size charts (`SIZE_SYSTEMS[*].chart`, rendered by SizeGuide when set).
- Bag: Phase 11 bag page reads `lines` and resolves display data; Phase 17 re-prices and
  validates; account bags can sync from the same line identity.

## 13. Remaining business data requirements

Verified materials/plating/stones per finish; real prices and price differences; real per-variant
inventory; brand size charts and conversions; delivery, packaging, returns and care copy;
assistance contact channels; dedicated photography per piece and per metal (see
PHOTOGRAPHY_BACKLOG.md §5). Note also that several catalogue `material` strings (e.g. "18k yellow
gold · 0.50 ct") are Phase 09 demonstration text that conflicts with the "Ayra Artificial
Jewellery" positioning; the PDP shows them only as "As listed" with a demonstration notice and
they need owner-approved replacements.

## 14. Verification (2026-12-11)

| Check                                             | Result                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests (`npm test`, per workspace)            | admin 14 · client 189 · shared 5 = **208 passed**, 0 failed (baseline 184; +23 Phase 10, +1 updated navigation test)                                                                                                                                                                                     |
| `tests/e2e/phase10.spec.js`                       | **30 passed**, 12 skipped (project-scoped), 0 failed                                                                                                                                                                                                                                                     |
| Full Playwright regression (`PW_REUSE_SERVERS=1`) | **286 passed, 184 skipped, 1 failed** of 471 — the failure is `phase07.spec.js:86` (Customer Trust pillar positions read mid-reveal on the homepage, which Phase 10 does not touch); `phase07.spec.js` re-run twice: 8 passed, 10 skipped, 0 failed. The baseline's known flake is `phase07.spec.js:134` |
| Lint / Prettier                                   | `npm run lint` clean; `npm run format:check` clean                                                                                                                                                                                                                                                       |
| axe (WCAG 2.0/2.1/2.2 A + AA tags)                | 0 violations on `/products/demo-ring-01`, `/products/demo-necklace-02`, the not-found page and the open Size Guide, in all three browser projects                                                                                                                                                        |
| Keyboard                                          | Thumbnails (arrow keys, `aria-current`), gallery arrows, viewer (arrows, Tab trapped, Escape restores focus to the opening slide), radio option groups, validation focus on the first available size — covered by `phase10.spec.js`                                                                      |
| Responsive                                        | 320, 390, 768, 1024, 1280, 1440, 1920: no horizontal overflow, no broken images, no layout shift (spec)                                                                                                                                                                                                  |
| Hero video checksums (after)                      | desktop `a6ae6b3e…f1997`, mobile `3b50860e…f1184` — unchanged                                                                                                                                                                                                                                            |
| Frozen opening                                    | `components/intro`, `config/openingExperience.js` and intro assets untouched                                                                                                                                                                                                                             |

Visual deliverables: `artifacts/phase10/` (22 PNGs, `desktop-interaction.webm`,
`mobile-interaction.webm`), produced by `CAPTURE=1 npx playwright test tests/e2e/phase10.capture.spec.js`.

### Stabilization re-verification (2026-12-11)

| Check                                                                           | Result                                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Prettier / ESLint                                                               | clean / clean                                               |
| Unit tests (`npm test`)                                                         | admin 14 · client 197 · shared 5 = **216 passed**, 0 failed |
| Production builds (`npm run build`)                                             | client and admin both succeed (sizes in §2)                 |
| Navigation specs (`phase10.spec.js` + `phase10.navigation.spec.js`, ×3 repeats) | **102 passed**, 60 skipped, 0 failed                        |
| `phase07.spec.js` ×10 repeats                                                   | **80 passed**, 100 skipped, 0 failed                        |
| Customer Trust test (former `:86`) ×30 repeats, 6 workers                       | **30 passed**, 0 failed                                     |
| Full Playwright regression                                                      | **291 passed, 201 skipped, 0 failed** of 492                |
| Hero video checksums                                                            | unchanged                                                   |

The `phase07` trust failure was a real readiness bug in the test: the pillars slide up 0.9rem
with a staggered transition after `data-revealed="true"`, and the test measured them at once. It
now waits until every pillar has no running animation and `transform: none` (no sleeps, no longer
timeouts, same assertions). The first full run also showed `phase10.spec.js:35` expecting the bare
product URL; with client-side navigation the existing `?variant=` write for a complete default
selection lands before the assertion, so the test now accepts that documented URL.

## 15. Material terminology inventory (stabilization, 2026-12-11)

The business is **Ayra Artificial Jewellery**, but the Phase 09 demonstration catalogue
(`data/mock/catalogue.js`) describes pieces in fine-jewellery terms. Nothing below was rewritten:
no replacement specification has been invented. IDs, slugs, variant IDs and the Phase 09 filter
fields (`metal`, `gemstone`) are unchanged.

### Conflicts by product (`material` line, plus name/description where they add a claim)

| Product                                            | Listed text                                              | Conflict type                                              |
| -------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------- |
| demo-ring-01 Aurelia Solitaire Ring                | 18k yellow gold · 0.50 ct                                | Gold purity; carat weight (implies diamond)                |
| demo-necklace-01 Celeste Pendant Necklace          | 18k rose gold · diamond; description "diamond solitaire" | Gold purity; diamond                                       |
| demo-earrings-01 Lumière Drop Earrings             | 18k white gold · pearl                                   | Gold purity; pearl type unstated                           |
| demo-bracelet-01 Riviera Tennis Bracelet           | Platinum · 3.20 ct total                                 | Platinum; carat weight                                     |
| demo-ring-02 Solenne Bezel Signet Ring             | 18k champagne gold · 0.85 ct                             | Gold purity; carat weight                                  |
| demo-earrings-02 Onda Sculpted Hoops               | 18k recycled yellow gold                                 | Gold purity; recycled-content claim                        |
| demo-ring-03 Verona Stacking Trio                  | 18k yellow gold · hand-twisted                           | Gold purity; handcraft claim                               |
| demo-ring-04 Lia Contoured Band                    | 18k champagne gold                                       | Gold purity                                                |
| demo-ring-05 Noemi Cathedral Solitaire             | 18k rose gold · 0.70 ct                                  | Gold purity; carat weight                                  |
| demo-ring-06 Sora Satin Signet Band                | Gold-plated brass · satin finish                         | Plausible but **unconfirmed** base metal and plating       |
| demo-earrings-03 Iris Bezel **Diamond** Studs      | 18k yellow gold · 0.40 ct total                          | Diamond in the product **name**; gold purity; carat weight |
| demo-earrings-04 Maren Huggie Links                | 18k rose gold                                            | Gold purity                                                |
| demo-earrings-05 Vesper Pearl Chandeliers          | 18k yellow gold · freshwater pearl                       | Gold purity; natural (freshwater) pearl                    |
| demo-earrings-06 Clio Petit Hoops                  | Gold-plated vermeil                                      | "Vermeil" implies a sterling-silver base (unconfirmed)     |
| demo-necklace-02 Elara Box Chain                   | 18k yellow gold · 45 cm                                  | Gold purity                                                |
| demo-necklace-03 Lyra Duo Layering Set             | 18k yellow gold · pearl accent                           | Gold purity; pearl type unstated                           |
| demo-necklace-04 Seraphina Rivière Collar          | 18k white gold · 4.10 ct total                           | Gold purity; carat weight                                  |
| demo-necklace-05 Nora Halo Pendant                 | 18k yellow gold · 0.35 ct; description "diamond cluster" | Gold purity; carat weight; diamond                         |
| demo-necklace-06 Talia Paperclip Link Chain        | Gold-plated sterling                                     | Sterling-silver base (unconfirmed)                         |
| demo-bracelet-02 Celine Sculpted Bangle            | 18k yellow gold · hinged oval                            | Gold purity                                                |
| demo-bracelet-03 Alba Pearl Station Bracelet       | 18k rose gold · Akoya pearl                              | Gold purity; Akoya (natural/cultured) pearl                |
| demo-bracelet-04 Siena Rope Chain Bracelet         | 18k yellow gold · 17.5 cm                                | Gold purity                                                |
| demo-bracelet-05 Vogue Half-Bezel **Diamond** Line | 18k yellow gold · 1.80 ct total                          | Diamond in the **name**; gold purity; carat weight         |
| demo-bracelet-06 Aria Pavé Crest Bangle            | 18k rose gold · 0.65 ct                                  | Gold purity; carat weight                                  |

No product makes hallmark or certification claims. Structured fields: `metalLabel` (Yellow /
Rose / White Gold, Gold Plated) and `gemstoneLabel` (Diamond, Pearl) drive the Phase 09 filters
and the PDP metal swatches; on their own they read as solid-gold and diamond claims.

### Variant data (`data/mock/productDetails.js`)

Variant option values are metal tones (`yellow-gold`, `rose-gold`, `white-gold`) plus sizes,
lengths and hoop sizes; demonstration SKUs encode the tone (`YG/RG/WG`). They carry no purity,
carat, hallmark or certification data. The labels "Yellow/Rose/White Gold" need an owner-approved
wording (for example a tone or plating name) before launch; the IDs can stay.

### Outside the product data (protected surfaces, listed only)

Image alt text and copy in `config/` repeat "18k gold" / "diamond": `heroCampaign.js` (hero
supporting lines — protected hero text), `navigation.js` (mega menu, incl. "gold and platinum"),
`homepageCategories.js`, `homepageOccasions.js`, `homepageCollections.js` ("Effortless 18k
silhouettes"), `homepageLifestyle.js`, `homepageGifting.js`, `homepageProducts.js`,
`listingConfigs.js`. Phase 10 does not edit these protected surfaces; they need the same owner
decision.

### What Phase 10 changed

- The PDP material line now carries an **"Illustrative specification"** note (like "Illustrative
  price") until the product's materials are verified; the Product Details accordion already says
  materials are illustrative.
- `materialSpecFor()` / `productMaterialSpecs` (in `productDetails.js`) expose separate
  `baseMaterial`, `finish`, `plating` and `decorativeStones` fields plus `verified`, on every detail
  record as `detail.materials`. All are `null` / `false` today. When verified, the PDP renders the
  structured fields instead of the listed text and drops the note.

### Business information needed

Per product (and per finish where they differ): base metal/alloy; plating type and thickness;
finish; decorative stone type as sold (e.g. simulant/glass/shell pearl — owner to state); any
nickel/lead compliance or skin-safety claim the owner can substantiate; approved display names for
the three tones; approved replacements for the names "Iris Bezel Diamond Studs" and "Vogue
Half-Bezel Diamond Line" (renaming keeps IDs and slugs, which do not contain "diamond"); approved
alt text and campaign copy for the `config/` surfaces above.
