# Catalogue Integration Architecture (Phase 19B)

Status: **READY_FOR_REVIEW** (Phase 19B only; Phase 19 as a whole is not complete).
Scope: the storefront (`frontend/client`) reading the Phase 16 public catalogue API. No backend
or admin files were changed. No Phase 17 (cart, order, payment) endpoint is called.

## 1. Sources: live in production, illustrative mock only in development and tests

| Build                     | Catalogue source                                                           | How                                                                                                             |
| ------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Production (`vite build`) | Live Phase 16 API, always                                                  | `isLiveCatalogue = import.meta.env.PROD \|\| VITE_CATALOGUE_SOURCE === 'live'` (`services/catalogue/source.js`) |
| Development (`vite`)      | Illustrative 24-piece mock by default                                      | Set `VITE_CATALOGUE_SOURCE=live` to use the API                                                                 |
| Unit tests (Vitest)       | Mock for component tests; live hooks tested directly with a mocked `fetch` | `src/tests/phase19bCatalogue.test.jsx`                                                                          |

There is no runtime fallback. When the API is empty, the storefront says so. When it fails, the
storefront shows an error with a retry. Every switch point is a module-level
`isLiveCatalogue ? live : mock` choice, so the production bundle drops the mock entirely.
Checked on the build output: none of the illustrative product names, ids, prices or variant
definitions appear in any production chunk.

Lazy evaluation keeps the fixtures out of production:

- `productLookup` builds its indexes on first use.
- `productDetails` exposes `getProductDetailDefinitions()`.
- `SIZE_SYSTEMS` moved to `data/sizeSystems.js`.

## 2. Layers

```
components / pages            (unchanged view models: ProductCard product, PDP `detail`)
  └─ hooks/useCatalogueDiscovery, useCatalogueProducts, useHomepageShelf,
     SearchOverlay/useOverlaySearch          (state, cancellation, loading/error/empty)
       └─ hooks/useCatalogueRequest          (one request ↔ one component; stale-safe)
            └─ services/catalogue/live/liveCatalogue  (request keys, DTO mapping, product refs)
                 ├─ services/catalogue/requestCache   (bounded LRU + TTL + in-flight de-dup)
                 ├─ services/catalogue/live/catalogueApi (endpoint wrappers)
                 └─ services/http (Phase 19A client: same-origin, timeout, GET retry once, abort)
```

- **Adapter**: `live/catalogueApi.js` wraps only the public reads. It uses `GET /products`,
  switching to `/search` when `q` is present, plus `GET /products/:slug`, `/categories`,
  `/categories/:slug/subcategories` and `/collections`. It never calls an admin route; the live
  tests assert this on every request.
- **Mapping**: `live/mapCatalogue.js` holds pure functions and is the only module that knows
  backend field names.

## 3. Field mapping (Phase 16 DTO → storefront view model)

### Card (`GET /products`, `/search` → `items[]`) → `ProductCard` product

| API field                         | View model                                              | Rule                                                                    |
| --------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| `id`                              | `id`                                                    | Opaque; nothing is inferred from its spelling.                          |
| `slug`                            | `slug`, `href = /products/:slug`                        | Canonical route unchanged.                                              |
| `name`                            | `name`                                                  |                                                                         |
| `category {slug,name}`            | `category` (name), `categorySlug`                       |                                                                         |
| `subcategory`                     | `subcategory`, `subcategorySlug`                        | `null` allowed                                                          |
| `collections[]`                   | `collections` (slugs), `collectionNames`                | PDP eyebrow uses the name                                               |
| `image {url,alt,role}`            | `images[0] {src,alt,role}`                              | `null` → `[]` → labelled placeholder                                    |
| `priceFromPaise` / `priceToPaise` | `price` / `priceTo`                                     | Integer paise; a range shows "From". An invalid price drops the record. |
| `availability`                    | `available`                                             | `in-stock` only. Missing inventory is out of stock, never "unlimited".  |
| `variantCount`                    | `variantNote`                                           | "N options" when more than 1                                            |
| —                                 | `material: null`, `label: null`, `compareAtPrice: null` | Never invented                                                          |

### Detail (`GET /products/:slug` → `product`) → PDP `detail`

| API field                                                              | View model                                                   | Rule                                                                                                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variants[]`                                                           | `variants[] {id, sku, options, price, available, imageRefs}` | Only returned combinations exist. A variant whose `productId` differs, or with a non-integer price, is dropped. A product with no usable variant is "not found". |
| `variant.options.finish` / `size` / `lengthMm` / `other[{name,value}]` | option ids `finish`, `size`, `length`, `other-<name>`        | `length` label: `400` → "40 cm"; `other` values are humanized                                                                                                    |
| (derived)                                                              | `options[]`                                                  | Built from the values present on variants. Sizes are never preselected; an axis with a single value is preselected.                                              |
| `images[]` + `variant.images[]`                                        | `gallery[]` (de-duplicated by URL)                           | A selected variant's photographs lead (`mediaByVariant`)                                                                                                         |
| `baseMaterial`, `plating`, `decorativeStones[].label`, `finish`        | `materials {…, verified}`                                    | The API sends these only when `specificationsVerified`. When none is present, nothing material is stated.                                                        |
| `description`, `tags`                                                  | `product.description`, `product.tags`                        |                                                                                                                                                                  |
| 404 `NOT_FOUND`                                                        | `null` → `ProductNotFound` (noindex)                         | Draft, archived, demonstration and unknown products are all not found                                                                                            |

### Facets (`data.facets`) → filter groups

| UI group (URL key)                                  | API parameter                              | Label in live mode                            |
| --------------------------------------------------- | ------------------------------------------ | --------------------------------------------- |
| `categories` (`category`)                           | `category`                                 | Category                                      |
| `subcategories` (`sub`)                             | `subcategory`                              | Style                                         |
| `metals` (`metal`)                                  | `finish`                                   | **Finish**. A finish is not a material claim. |
| `gemstones` (`gem`)                                 | `stone`                                    | Stone (verified specs only, per the API)      |
| `collections` (`col`)                               | `collection`                               | Collection                                    |
| `occasions` (`occ`)                                 | `occasion`                                 | Occasion                                      |
| `availability` (`avail`: `available`/`unavailable`) | `availability` (`in-stock`/`out-of-stock`) | Ready to Order / Currently Unavailable        |
| `minPrice`/`maxPrice` (INR)                         | `minPricePaise`/`maxPricePaise` (× 100)    |                                               |

Facet rules:

- Counts are exactly what the API returns. Each group's counts apply the other groups' selections.
- Groups locked by the route are hidden.
- A selected value missing from the facets stays visible with a count of 0, so it can be removed.
- URL values are validated by the backend's value pattern (at most 8 per group); unknown values
  are dropped.

### Route context → scope

| Route                  | API                                                      |
| ---------------------- | -------------------------------------------------------- |
| `/shop/:category`      | `categoryScope`                                          |
| `/shop/:category/:sub` | `categoryScope` + `subcategoryScope`                     |
| `/collections/:slug`   | `collectionScope`                                        |
| `/new-arrivals`        | `view=new-arrivals`                                      |
| `/bestsellers`         | `view=bestsellers` (editorial ranking)                   |
| `/occasions/:slug`     | `occasion=` group filter (the API has no occasion scope) |
| `/gifting/:slug`       | `gifting=` group filter                                  |
| `/search?q=`           | `GET /search`                                            |

Search rules:

- The query is trimmed to the API limits (8 terms, 100 characters).
- It keeps the API relevance order unless the customer chose another sort.
- There is no local ranking.

## 4. Behaviour

### Listing (`useLiveListing`)

- **First request**: covers the URL's `page`. A restored `?page=3` loads 36 pieces in one request,
  capped at 4 pages, which is the API's 48-item maximum.
- **Load More**: requests exactly the next 12, one request at a time. Responses are appended only
  if they still belong to the current query, de-duplicated by id. The URL `page` is then updated
  with `replace`.
- **Query, filter or sort change**: starts a new first request and drops appended pages. Obsolete
  requests are aborted.
- **Totals**: the API's `totalItems`. While loading, results are not shown (skeleton) and no count
  is claimed. Facets stay on screen marked `aria-busy`.
- **Empty and error**: empty is honest ("No pieces found"); an error shows "Try again".

### Mobile drawer (`useLiveFilterPreview`)

- The draft stays local until "Show N pieces".
- N comes from a debounced (250 ms) `pageSize=1` request per settled draft. The same response
  gives the draft facets.

### Search overlay (`useLiveOverlaySearch`)

- Requests are debounced by 300 ms.
- The previous request is abandoned when the query changes.
- Totals are exact, and Enter opens `/search`.
- The "Pieces to discover" section shows available featured pieces from the API.
- Category and collection links still come from the navigation configuration.

### Product page

- Shows a loading skeleton, then the product, a not-found page (noindex), or an error with retry.
- **Variant availability**: server semantics only. Unavailable or nonexistent combinations are
  disabled, and add-to-bag re-checks against the loaded record.
- **Missing media**: a labelled "Photography in preparation" frame.
- **Zoom**: the existing viewer offers zoom only when `naturalWidth` exceeds the displayed width.
  It never upscales.
- **Complete the Look**: one request for up to 4 available pieces from the same collection (else
  the same category), with `excludeProductId`.
- **Recently viewed**: resolved from stored ids through the shared cache, at most 4.

### Quick View (live)

- Shows the card data straight away.
- The product record comes from the shared cache, so opening the product page afterwards costs no
  request.
- Lists the real option values, with no sample selectors. Choosing options and adding happen on
  the product page.

### Homepage

- **New & Noteworthy**: `view=new-arrivals`, sort `newest`, 8 items.
- **Forever Favourites**: the curated `view=bestsellers` with `sort=bestselling`, 2 items. Per the
  updated Phase 16 contract the curated view returns ranked products only, in ascending
  `bestsellerRank` with public ID as the tie-breaker, and labels `meta.rankingSource: "editorial"`.
  The eyebrow reads "The Editor's Edit", not "The Most Loved".
  - The API order is kept exactly; nothing is re-sorted locally.
  - Fewer ranked products than positions show fewer cards. Missing positions are never filled
    with unranked products, and no second request is made to pad the shelf.
  - A response that does not confirm `rankingSource: "editorial"` is treated as empty.
  - Tests: `src/tests/phase19bBestsellers.test.jsx` (MOCKED) and the LIVE homepage and
    `/bestsellers` cases in `e2e-live/catalogue.live.spec.js`.
- While loading, placeholder cards keep the layout. An empty or failed shelf omits the section.
  This is the honest unavailable state for an unconfigured editorial ranking.
- **`/bestsellers` page (live)**: same curated view. Its eyebrow reads "The Editor's Edit" and its
  description "Pieces selected and ordered by our editors." (the illustrative "Most Loved Edits"
  and "demonstration pieces" copy remains in development builds only).
- **General `sort=bestselling`** on other listings ("Editor's Selection"): the API places ranked
  products first, then unranked products in stable public-ID order. The storefront shows that
  order as returned.
- Layout, order, carousel alignment and motion are unchanged.

### Bag and wishlist (`useLiveProductLookup` + `resolveBag(lines, lookup)`)

- Stored data stays identity and quantity only; nothing is migrated.
- Prices always come from the loaded catalogue record.

Lookup statuses:

| Status                      | Meaning                                                                       |
| --------------------------- | ----------------------------------------------------------------------------- |
| `available` / `unavailable` | From the API                                                                  |
| `removed`                   | Only when the API answered 404, or the variant is absent from a loaded record |
| `pending`                   | Still loading                                                                 |
| `unverified`                | Network failure, or no stored reference for the product                       |

`unverified` lines are kept, excluded from the subtotal, and offer "Try again". Nothing is ever
deleted automatically. Checkout opens only when every line is `available`.

### Product references (`productRefs.js`)

- The public API has no lookup by id, so every product shown from the live catalogue records its
  id → slug pair. The record is public identifiers only, kept in localStorage
  (`ayra:product-refs:v1`, at most 400 entries, LRU).
- A saved id without a reference is `unknown`: shown as "could not be loaded", never removed.
- Phase 19C (server cart and wishlist) removes this need.

### Identifiers

- Wishlist and recently-viewed id validation now accepts the backend public-id pattern
  (`-+` separators).
- The bag already used it (Phase 19A).

## 5. Caching, de-duplication and invalidation

| Item                | Behaviour                                                                                                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cache               | One shared request cache for the whole storefront: 60 entries, fresh for 60 s, LRU                                                                                                                                                                                                                         |
| Concurrent requests | Callers of the same key share one request                                                                                                                                                                                                                                                                  |
| Abort               | A request is aborted only when every caller has released it                                                                                                                                                                                                                                                |
| Failures            | Never cached                                                                                                                                                                                                                                                                                               |
| 404                 | Cached as `null` for 60 s                                                                                                                                                                                                                                                                                  |
| Invalidation        | Time-based; a full page load starts empty. No cross-tab or push invalidation exists. A price or stock change is visible within 60 s or on reload. Phase 17's server validation remains authoritative at order time.                                                                                        |
| Requests            | No N+1 for listings or shelves; one request per listing page. Bag, wishlist and recently-viewed need one detail request per distinct product (at most 4 concurrent, de-duplicated). This is a documented gap: there is no batch public endpoint, and Phase 17 `cart/validate` is the intended replacement. |
| Session             | The Phase 19A session restore is unchanged; catalogue requests carry no session dependency.                                                                                                                                                                                                                |

## 6. SEO

- Product slugs and canonical routes are unchanged; the product page emits `rel=canonical`.
- Not-found and error product pages emit `noindex`.
- No structured data, reviews or ratings are emitted.

Remaining for Phase 20:

- server-rendered or pre-rendered metadata (the SPA writes `<title>`/`<meta>` client-side)
- a sitemap from the API
- Product JSON-LD once prices and availability are final
- `410` for archived products

## 7. Media

- Only API image references are used; the API filters them by `CATALOGUE_MEDIA_ORIGINS` (HTTPS).
- No staged or conceptual photography was integrated, and the Cloudinary hero configuration is
  untouched.
- Missing or unapproved media shows a labelled placeholder in the reserved frame.

## 8. Known limitations and dependencies

- **Category subcategory navigation**: still editorial configuration
  (`config/listingConfigs.js`), not `/categories/:slug/subcategories`. The editorial intros are
  kept by design. A subcategory unknown to the API simply returns no pieces.
- **Occasion and gifting routes**: use group filters, because the API has no scope for them.
  The occasion facet is therefore hidden on those routes.
- **Editorial ranking dependency**: `view=bestsellers` needs `bestsellerRank` values set by
  catalogue administrators. Without them the homepage section is omitted.
- **Price facet**: the price control keeps the existing presets. The API does not return a price
  histogram.
