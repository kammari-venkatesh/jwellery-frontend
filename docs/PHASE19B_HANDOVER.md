# Phase 19B — Live Storefront Catalogue Integration (handover)

Status: **READY_FOR_REVIEW** (2026-12-11), for the authorized Phase 19B scope only.

- Not approved. Phase 19 as a whole is not complete, and Phase 19C has not started.
- Nothing was committed, pushed, merged or deployed.
- This is a client-owned document. Shared phase trackers were not edited, because other agents
  are working concurrently.

Architecture, field mapping, caching and behaviour: `CATALOGUE_INTEGRATION_ARCHITECTURE.md`.

## 1. Delivered

| Area               | Result                                                                                                                                                                                                                                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source             | Production builds always read the Phase 16 public API. The 24 illustrative pieces are used only in development and tests. There is no runtime fallback: an empty catalogue gives an honest empty state, and a failure gives an error with retry.                                                                                                           |
| Adapter            | `services/catalogue/live/*` uses only the public reads, through the Phase 19A `services/http`. No new dependencies. No Phase 17 or admin endpoint is called; the LIVE suite asserts this on every request.                                                                                                                                                 |
| Listing            | Filters, sort and pagination run server-side. Filters are OR within a group and AND across groups, using the API's exact `totalItems` and facets. URL state is kept. Load More appends only responses for the current query, de-duplicated. Restored `?page=N` loads in one request.                                                                       |
| Mobile drawer      | Draft-and-apply is kept. "Show N pieces" uses a debounced `pageSize=1` count.                                                                                                                                                                                                                                                                              |
| Search             | API relevance only. Debounced by 300 ms and cancellable; Enter opens `/search`.                                                                                                                                                                                                                                                                            |
| Product page       | Variants come only from returned combinations; sold-out and nonexistent combinations are disabled. Specifications appear only when verified, and there is no "Illustrative price" note in live mode. Missing media shows a labelled placeholder. Draft, archived, demonstration and unknown products show not-found with `noindex`. Error state has retry. |
| Cards / Quick View | API price ranges ("From"), option counts and a labelled image placeholder. Quick View uses the shared detail cache.                                                                                                                                                                                                                                        |
| Homepage           | New arrivals use `view=new-arrivals`. "Forever Favourites" uses the editorial ranking (`view=bestsellers`, with `rankingSource: 'editorial'` required); the copy reads "The Editor's Edit" and makes no sales claim. An empty or failed shelf hides itself. Layout and motion are unchanged.                                                               |
| Bag / wishlist     | Catalogue prices are authoritative. A network failure gives `unverified` (kept, retryable). Only a confirmed 404 or missing variant gives `removed`. No automatic deletion. Checkout requires every line to be available, and no payment or order integration was added.                                                                                   |
| Phase 19A auth     | Unchanged. All 18 LIVE auth tests pass.                                                                                                                                                                                                                                                                                                                    |

Contribution from another session: `src/tests/phase19bBestsellers.test.jsx`, the `rankingSource`
confirmation in `useHomepageShelf.js` and `config/homepageProducts.js`, a matching LIVE test, and
the architecture doc's bestsellers section. These were reviewed, kept, and verified in the runs
below.

## 2. Verification (fresh, 2026-12-11)

| Check                                                                                                     | Result                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint (`client`, `tests`) / Prettier (`client`, `tests`, `docs`)                                         | Clean                                                                                                                                                                                                                                                                                                           |
| Unit: client (Vitest)                                                                                     | **311 passed, 0 failed** (28 files). Phase 19B adds 30, all MOCKED API: `phase19bCatalogue` (23) and `phase19bBestsellers` (7).                                                                                                                                                                                 |
| Unit: shared                                                                                              | 14 passed                                                                                                                                                                                                                                                                                                       |
| **LIVE backend suite** (`client/e2e-live`, real Phase 15/16 API, disposable MongoDB, synthetic catalogue) | **45 passed, 0 failed, 3 skipped** (18 auth + 24 catalogue + 3 responsive/axe). The 3 skips are the responsive/axe tests' copies in the mobile project, which set widths explicitly and run once. 45/45 on the final code, and also on the two runs immediately before the last one-line `ProductPrice` change. |
| Responsive (LIVE)                                                                                         | Listing, search, three product pages and not-found at **320, 375, 390, 430, 480, 768, 1024, 1280, 1440 and 1920 px**: no horizontal overflow.                                                                                                                                                                   |
| Accessibility (LIVE, axe WCAG 2 A/AA + 2.2 AA, after loading and finite animations settle)                | 0 violations on 6 pages × 3 widths (390, 768, 1440). Also 0 on the empty, error, mobile filter drawer and search overlay states. Escape returns focus to the filter button.                                                                                                                                     |
| **MOCKED storefront regression** (`tests/e2e`, all specs, 3 projects, own ports)                          | **427 passed, 9 failed, 227 skipped** of 663. **All 9 failures are `admin.spec.js`** (see §4). Storefront: 0 failures.                                                                                                                                                                                          |
| Phase 09 + Phase 10/11 after their final changes                                                          | `phase09` × 5 repeats: 40 passed, 0 failed. `phase10` + `phase11`: 66 passed, 0 failed.                                                                                                                                                                                                                         |
| Production build                                                                                          | Main JS **507.66 kB / 157.24 kB gzip**, against 515.55 / 157.22 for Phase 19A (−7.89 kB raw, +0.02 kB gzip). Product page chunk 33.2 / 10.8 kB. Route-level lazy loading unchanged (16 JS chunks).                                                                                                              |
| Hero checksums (SHA-256)                                                                                  | Unchanged. Desktop `a6ae6b3eb6820c14fc75fb393b65fe0f7c35d21836e37b76b7cb3b597ddf1997`, mobile `3b50860efa26d744e9e5039867010f68b95bfe916bbcf2ee48747b4fe75f1184`.                                                                                                                                               |

### Production mock exclusion (evidence)

The production build (`vite build`) was searched across all 16 JS chunks. Each of these appears in
**0** files:

- illustrative product names: Celeste, Aurelia, Solenne, Lumière, Riviera, Onda, Verona
- illustrative ids: `demo-ring`, `this-piece`
- mock copy: "illustrative sample", "Sample price", "Illustrative prices", "Illustrative price"
- `productDetailDefinitions`
- test-only material: the `.invalid` media origin, the `/catalogue/stock` control route and the
  `AYRA_LIVE*` variables

The cause is a module-level `isLiveCatalogue` constant that the bundler folds, together with lazy
fixture construction.

**Limitation:** four mock product photographs are still copied to `assets/`, because the bundler
emits imported assets even when the importing module is tree-shaken. No JS, CSS or HTML references
them, so they are never requested. Removing them would mean restructuring the mock module's image
imports; that is recorded for Phase 20.

### Performance (LIVE harness, local, production build, median of 5 cold page loads)

| Journey                                                 | Median (min–max)                   | API requests            | API bytes |
| ------------------------------------------------------- | ---------------------------------- | ----------------------- | --------- |
| `/shop/rings`, desktop, until "Showing 12 of 14"        | 102 ms (84–142)                    | 2 (session + listing)   | 6.4 kB    |
| `/shop/rings`, 390 px                                   | 159 ms (140–197)                   | 2                       | 6.4 kB    |
| Product page, until purchasable                         | 159 ms (136–217)                   | 2 (session + product)   | 1.9 kB    |
| `/search?q=necklace`                                    | 177 ms (125–209)                   | 2                       | 2.4 kB    |
| Homepage, until the editorial shelf renders             | 163 ms (138–259)                   | 3 (session + 2 shelves) | 5.7 kB    |
| Load More (next 12), warm                               | 50 ms                              | 1                       | —         |
| Overlay search, typing "necklace" (8 keys, 60 ms apart) | results 790 ms after the first key | **1** `/search` request | —         |

These are loopback timings, not production network figures.

## 3. Test harness (client-owned)

- **Isolation:** every LIVE run now allocates its own free ports (client, API, control, MongoDB)
  and uses a unique database, `ayra_live_<random>_test`, in a fresh temporary dbpath. Its build
  goes to `e2e-live/dist/run-<port>`. Concurrent runs by other agents were observed sharing the
  machine without conflict. Vite 8 allows one dev or preview server per project, so the harness
  passes Vite's documented `--bypass-lock` to its own servers only. Other agents' processes were
  never stopped.
- **Cleanup:** the harness removes its own `mongod` and dbpath on SIGTERM, SIGINT and SIGHUP, on
  uncaught errors or a failed setup, and when its parent test runner dies. The Playwright
  `globalTeardown` deletes the run's build folder. After every run this session, no process,
  build folder or temporary database was left behind.
- **Synthetic catalogue** (`catalogueSeed.mjs`):
  - 26 public synthetic pieces with sold-out, partially sold-out and missing combinations, one
    verified-spec piece, two editorial ranks, and one image on an unapproved origin.
  - Plus one draft and one demonstration product, which are never public.
  - Test-only controls change stock and status for synthetic records only.
  - Images use a reserved `.invalid` origin, answered by a test route with local fixture bytes;
    API responses are never altered.
- **`client/e2e-live/regression.config.js`** runs the shared MOCKED regression unchanged, on its
  own ports. The shared root `playwright.config.js` was not edited.
- **Run commands** (from `frontend/client`):
  - LIVE suite: `npx playwright test -c e2e-live/playwright.live.config.js`
  - Mocked regression (from `frontend`):
    `npx playwright test -c client/e2e-live/regression.config.js --output <dir>`

## 4. Consolidated regression and coordination with Antigravity

The consolidated frontend regression is **not green**: 9 failures, all in `tests/e2e/admin.spec.js`
(3 tests × 3 projects).

- The spec asserts the removed Phase 00 admin shell: the "Jewellery Admin" heading and the
  "Phase 00 · Admin foundation" text.
- The admin app now shows the AYRA operations sign-in page (`h1` "AYRA", "Sign In").
- The font test also fails: Marcellus is not reported as loaded when it is sampled on the new
  page.

The spec is admin-owned. Under this phase's boundaries it was **not modified**.

Coordination: Antigravity's `PHASE18B_INTEGRATION_READINESS.md` §2 proposes replacing the Phase 00
checks with fail-closed `/login` shell assertions: `h1` AYRA, "Sign In to Operations", no
"Phase 00", axe on `/login`, while keeping the overflow and font checks.

- **The storefront side agrees.**
- Nothing in that proposal touches storefront tests or fixtures.
- The font check should wait for `document.fonts.ready`, or for a Marcellus-rendered element,
  before sampling, because it currently fails on the new page.
- The storefront-only session fixture (`tests/e2e/fixtures.js`) answers `GET /api/v1/auth/session`
  **only for the storefront origin**, so admin authentication requests are never intercepted.

The patch is Antigravity's or the owner's to apply. A fresh complete run must pass before
"consolidated regression green" is claimed. It has not been claimed.

## 5. Shared-file edits (coordination notes)

- `tests/e2e/phase09.spec.js`: the numeric-sort check now waits until the grid has re-rendered.
  The URL commits before the router's transition renders, which failed 2 of 5 runs. The assertion
  itself is unchanged: more than one price, ascending.
- No backend, admin, lockfile, dependency or root-config changes.

## 6. Remaining limitations and dependencies

1. **No public lookup by id.** The bag, wishlist and recently-viewed lists resolve products
   through locally remembered id → slug pairs (at most 400, public identifiers only).
   - An unknown id stays "could not be checked"; it is never removed.
   - This needs one detail request per distinct product.
   - Phase 19C (server cart, wishlist and `cart/validate`) is the intended replacement.
2. **Editorial ranking.** `bestsellerRank` must be set by administrators. Without it, the homepage
   section is omitted and `/bestsellers` shows the honest empty state.
3. **Cache invalidation is time-based** (60 s). A price or stock change appears within 60 s or on
   reload. The server is authoritative at order time (Phase 17).
4. **Subcategory navigation tabs** remain editorial configuration; they are not loaded from
   `/categories/:slug/subcategories`.
5. **Occasion and gifting routes** use group filters, because the API has no scope for them.
6. **Option values** come back lowercased from the backend (for example, the clasp `lobster`).
   The storefront humanizes them for display.
7. **SEO (Phase 20):**
   - server- or pre-rendered metadata
   - an API-driven sitemap
   - Product JSON-LD once prices are final
   - `410` for archived products
   - no structured data, reviews or ratings are emitted today
8. **Supporting-page copy** still describes the storefront as a preview with illustrative prices.
   This is accurate while checkout stays disabled; revisit it at launch.
9. **Release blockers carried over from Phase 19A:** email delivery, and same-origin `/api` in
   production.

## 7. Artifacts (gitignored, `frontend/artifacts/phase19b/`)

- `screenshots/`: 24 PNGs (12 states at 1440 px and 390 px) from the LIVE harness with synthetic
  data only. The states are listing, filtered listing, empty, search, sold-out size, verified
  specifications, no photography, not found, homepage shelves, error with retry, bag
  "could not be checked", and bag with catalogue price.
- `recordings/desktop/`, `recordings/mobile/`: one video each of browse → filter → Load More →
  product → add → bag.
- `live-results/`: LIVE test output directory.

No credentials, personal data or tokens appear in any capture.
