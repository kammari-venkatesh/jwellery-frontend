# Catalogue & Discovery Architecture — Phase 09

Last Updated: **2026-12-10**
Status: **READY_FOR_REVIEW**
Scope: Shared storefront product discovery routes, pure filtering/sorting/search engine, URL state validation, persistent wishlist synchronization, desktop/mobile UI architecture, and production performance baseline.

> [!NOTE]
> All products, prices (`paise` -> formatted INR), stock flags, and sample campaigns in `client/src/data/mock/catalogue.js` are **illustrative frontend fixtures** only. Real product inventory, backend query APIs, and Product Detail Page (`Phase 10`) remain intentionally deferred.

---

## 1. Shared Discovery Routing (`routes.jsx` & `listingConfigs.js`)

Rather than duplicating per-category React pages, one shared [ProductListingPage.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/pages/ProductListingPage/ProductListingPage.jsx) resolves contextual headings, breadcrumbs, base filters, locked facets, and subcategory tabs via [listingConfigs.js](file:///Users/venkatesh/Jwellery/frontend/client/src/config/listingConfigs.js).

| Route Pattern                  | `routeType`   | Context Mode                                       | Locked Facets / Base Scope                                    |
| ------------------------------ | ------------- | -------------------------------------------------- | ------------------------------------------------------------- |
| `/shop`                        | `all`         | All Jewellery (`24` pieces)                        | None (`All Jewellery.`)                                       |
| `/shop/:category`              | `category`    | Rings, Earrings, Necklaces, Bracelets              | Locks `category` (`baseFilter.category`)                      |
| `/shop/:category/:subcategory` | `subcategory` | Style/Subcategory focus (e.g. Solitaire, Hoops)    | Locks `category` + `subcategory`                              |
| `/new-arrivals`                | `newArrivals` | Curated new pieces (`7` pieces)                    | `baseFilter.newArrivalOnly: true`                             |
| `/bestsellers`                 | `bestsellers` | Signature favourites                               | `baseFilter.bestsellerOnly: true`, default sort `bestselling` |
| `/collections`                 | `collections` | All collections overview                           | Signature/Everyday Gold/Modern Heirlooms                      |
| `/collections/:slug`           | `collection`  | Signature, Everyday Gold, Modern Heirlooms, Bridal | `baseFilter.collection`                                       |
| `/occasions/:slug`             | `occasion`    | Wedding, Everyday, Celebrations                    | `baseFilter.occasion`                                         |
| `/gifting`, `/gifting/:slug`   | `gifting`     | Gifting & curated gift recipients                  | `baseFilter.gifting`                                          |
| `/search`                      | `search`      | Query search (`/search?q=...`)                     | Compact text intro + query search bar                         |

### Static Bundle & Megamenu Isolation

`CATALOGUE_DISCOVERY_ROUTES` are mounted synchronously in [routes.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/routes/routes.jsx) so desktop/mobile navigation transitions resolve immediately without async spinner states. Images referenced by `catalogue.js` and `listingConfigs.js` are restricted strictly to `src/assets/products/` and `src/assets/lifestyle/` — **never** `src/assets/editorial/`, preserving lazy megamenu asset deferral verified by `tests/e2e/navigation.spec.js`.

---

## 2. Pure Catalogue Query Service (`client/src/services/catalogue/`)

Catalogue querying lives in pure, framework-agnostic ESM modules:

- [filterMeta.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/filterMeta.js): Canonical option tables (`CATEGORY_OPTIONS`, `SUBCATEGORY_OPTIONS`, `METAL_OPTIONS`, `GEMSTONE_OPTIONS`, `COLLECTION_OPTIONS`, `OCCASION_OPTIONS`, `AVAILABILITY_OPTIONS`), `PRICE_PRESETS`, `SORT_OPTIONS`, and `FILTER_ALLOWLISTS`.
- [catalogueFilters.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/catalogueFilters.js):
  - `applyBaseContext(products, baseFilter)`: Enforces immutable route-level predicates first.
  - `applyUserFilters(products, filters, excludeGroup)`: Enforces **OR within the same facet group** (e.g. `Yellow Gold OR Rose Gold`) and **AND across distinct facet groups** (e.g. `Metal AND Gemstone AND numeric INR bounds`).
  - `buildFacetGroups(...)`: Computes live facet option counts by running `applyUserFilters` with `excludeGroup` equal to each facet's own group so selectable sibling counts stay accurate. Empty/single-option facet groups are omitted automatically.
- [catalogueSearch.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/catalogueSearch.js): Unicode NFD accent folding (`"Lumière"` -> `"lumiere"`), whitespace collapsing, and deterministic multi-token weighted scoring across `name` (`+30` exact prefix, `+18` word/substring), `tags` (`+12`), `category` / `subcategory` (`+10`), `metal` / `gemstone` (`+8`), `collections` (`+6`), and `description` (`+4`).
- [catalogueSort.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/catalogueSort.js): Deterministic sorting (`featured`, `newest`, numeric `price-asc` & `price-desc`, `bestselling`) with stable `sortOrder` and `id` tie-breakers. Prices are always compared numerically in paise (`Number`), never formatted strings.
- [urlState.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/urlState.js): Allowlist validation on `category`, `sub`, `metal`, `gem`, `col`, `occ`, `avail`, bounded numeric INR `minPrice`/`maxPrice` (auto-swapping inverted bounds), bounded `page` (`1..50`), validated `sort`, and normalized `q`. Unknown params or malformed inputs degrade cleanly without errors.
- [catalogueService.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/catalogueService.js): Composes base context -> search -> user filters -> sort -> active chip tokens -> 12-item slicing (`PAGE_SIZE = 12`).

---

## 3. State Synchronisation & Layout Contracts

### Rapid Filter + Sort URL Concurrency (`useCatalogueDiscovery.js`)

[useCatalogueDiscovery.js](file:///Users/venkatesh/Jwellery/frontend/client/src/hooks/useCatalogueDiscovery.js) wraps React Router `useSearchParams` with a `pendingQueryRef` queue. If a user clicks multiple filters or changes `Sort by` in quick succession before React commits an earlier router update, `commitState` reads from `pendingQueryRef.current` rather than a stale closure `searchParams`, clearing `pendingQueryRef` cleanly inside `useEffect` once committed or on `pathname` change.

### Persistent Shared Wishlist (`wishlistStore.js` & `WishlistContext.jsx`)

- **Phase 11:** now `localStorage['ayra:wishlist:v2']` (versioned, cross-tab, migrated from the session key below); see `BAG_WISHLIST_ARCHITECTURE.md`.
- Previously stored by [WishlistContext.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/state/WishlistContext.jsx) under `sessionStorage['storefront:wishlist:v1']` (per tab; survives refresh). _Corrected in Phase 10: an earlier version of this note described a `localStorage['ayra:wishlist']` key with cross-tab sync, which the code does not implement._
- Provided globally through [WishlistContext.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/state/WishlistContext.jsx) inside [StorefrontLayout.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/layouts/StorefrontLayout/StorefrontLayout.jsx) so toggling a heart on `HomePage`, `/shop/*`, or `/search` updates every surface synchronously.

### Sticky Header & Toolbar Alignment

`StorefrontLayout` exposes `data-header-compact={compact}` on `.shell`, setting `--sticky-offset` (`116px` full header, `80px` compact header on desktop; `64px` on `< 1024px`). [ListingToolbar.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/components/catalogue/ListingToolbar/ListingToolbar.jsx) sticks cleanly at `top: var(--sticky-offset)` without overlapping `SiteHeader` or causing layout shifts.

### Search Overlay Integration

[SearchOverlay.jsx](file:///Users/venkatesh/Jwellery/frontend/client/src/components/navigation/SearchOverlay/SearchOverlay.jsx) preserves arrow-key keyboard traversal while submitting `Enter` and `"View all X matching pieces"` directly to canonical `/search?q=...` URLs built via `URLSearchParams`.

---

## 4. Accessible UI Components (`client/src/components/catalogue/`)

All components live in `frontend/client/src/components/catalogue/` using pure CSS Modules (`catalogue.module.css`) and design system tokens:

- `CatalogueBreadcrumbs`: Accessible `<nav aria-label="Breadcrumb">` with `aria-current="page"`.
- `CategoryIntroduction`: Split editorial header on desktop (with collection campaign image on category/collection pages) collapsing to compact single-column typography above the fold on mobile, and clean text + inline search input on `/search`.
- `SubcategoryNavigation`: Editorial underline navigation tabs (`overflow-x: auto` on narrow screens, hairline active state).
- `ListingToolbar` & `SortSelector`: Filter toggle with active badge count, accurate result count, and native accessible `<select>` (`Sort by` kept accessible via visually-hidden CSS rather than `display: none` at `< 480px`; `aria-controls` attached cleanly only when `#desktop-filter-sidebar` or mounted `#mobile-filter-drawer` exists).
- `FilterSidebar`, `FilterGroup` & `PriceRangeFilter`: Collapsible desktop `256px` panel using WAI-ARIA `AccordionItem` (`headingLevel="h2"` directly under `<h1>`), live facet counts, INR bracket buttons, and numeric Min/Max controls.
- `ActiveFilters`: Independently removable filter chips (`Remove filter: <Label>`) + `Clear all`.
- `MobileFilterDrawer`: Wraps shared accessible `Drawer` (`side="start"`, focus trap, Escape dismissal, scroll lock) with isolated draft state displaying live `Show N pieces` count; dismissing discards draft state while `Show N pieces` commits URL state atomically.
- `ListingProductGrid`, `CatalogueEmptyState` & `LoadMoreProducts`: 4-col (`>= 1280px` sidebar collapsed) / 3-col (`>= 1024px` sidebar open) / 2–3-col tablet / 2-col mobile grid reusing approved `ProductCard` and `ProductQuickView` with zero page horizontal overflow (`320px–1920px`).

---

## 5. Production Build & Lab Performance (`vite preview`)

Measured from `frontend/client/dist` (Vite `8.4.2`, Node `24.21.0`) comparing Phase 08 vs Phase 09:

- **Client Main JS:** `431.18 kB` (`133.93 kB` gzip) -> **`492.41 kB` (`149.27 kB` gzip)** (`+61.23 kB` raw / `+15.34 kB` gzip)
- **Client Main CSS:** `131.93 kB` (`21.02 kB` gzip) -> **`146.68 kB` (`23.08 kB` gzip)** (`+14.75 kB` raw / `+2.06 kB` gzip)
- **Lazy `OpeningOverlay` Chunk:** `78.63 kB` (`30.69 kB` gzip) JS + `4.44 kB` (`1.38 kB` gzip) CSS (unaffected)

Local Chromium lab measurements (`127.0.0.1:4174` / `4175`, `storefront:opening-seen = '1'`):

| Route                    | Viewport   | LCP (`img`) | CLS      | Long Tasks / TBT | DCL / Load        | Requests (`Images`) | Transfer (`Images`)     |
| ------------------------ | ---------- | ----------- | -------- | ---------------- | ----------------- | ------------------- | ----------------------- |
| `/shop/rings`            | `1440×900` | `96 ms`     | `0.0011` | `0` / `0 ms`     | `44 ms` / `44 ms` | `15` (`8`)          | `841.2 KB` (`576.1 KB`) |
| `/search?q=diamond+ring` | `1440×900` | `68 ms`     | `0.0014` | `0` / `0 ms`     | `31 ms` / `31 ms` | `12` (`5`)          | `621.0 KB` (`355.9 KB`) |
| `/shop/rings`            | `390×844`  | `56 ms`     | `0.0008` | `0` / `0 ms`     | `31 ms` / `32 ms` | `15` (`8`)          | `841.2 KB` (`576.1 KB`) |

Interactive desktop facet toggle + URL commit + chip bar render (`Yellow Gold` on `/shop/rings`): **`96 ms`**.

---

## 6. Future Integration Handoff (Phases 10 & 16)

1. **Phase 10 (`/products/:slug`) — implemented (READY_FOR_REVIEW):** the existing `/products/demo-*` links now open the shared product detail page. `catalogue.js` is unchanged; variants, gallery roles and photography status live in `data/mock/productDetails.js` and `services/product/`. See [PRODUCT_DETAIL_ARCHITECTURE.md](PRODUCT_DETAIL_ARCHITECTURE.md).
2. **Phase 16 (Catalog API):** Swap `listAllCatalogueProducts()` inside [catalogueService.js](file:///Users/venkatesh/Jwellery/frontend/client/src/services/catalogue/catalogueService.js) and `useCatalogueDiscovery.js` for paginated server queries while preserving `parseCatalogueSearchParams` and `serializeCatalogueSearchParams` URL contracts verbatim.
