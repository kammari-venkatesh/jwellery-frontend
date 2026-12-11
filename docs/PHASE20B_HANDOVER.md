# Phase 20B handover: storefront security, SEO, performance & production readiness

**Status: READY_FOR_REVIEW.** Not approved; owner authorization is required. The storefront is
**not** production-ready: see `STOREFRONT_PRODUCTION_READINESS.md` for the blocking business and
infrastructure items. No commit, push, merge or deployment was made. Phase 21 has not started.

## What changed (all under `frontend/client/` unless stated)

| File                                                                                                                                          | Change                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `build/storefrontBuild.mjs` (new)                                                                                                             | Vite plugins: production mock-catalogue stub; build-time static SEO heads (`<route>.html`), generic fallback `index.html`, `robots.txt` |
| `scripts/generate-sitemap.mjs` (new)                                                                                                          | Post-build sitemap from the live public API                                                                                             |
| `src/config/site.js` (new)                                                                                                                    | Origin parsing, indexing gate, robots constants                                                                                         |
| `src/seo/routeSeo.js`, `src/seo/structuredData.js` (new)                                                                                      | Route SEO data; JSON-LD builders with escaping                                                                                          |
| `src/components/seo/PageMeta.jsx` (new)                                                                                                       | Title, description, robots, canonical, OG, Twitter, JSON-LD                                                                             |
| `src/data/mock/productionStub.js` (new)                                                                                                       | Empty catalogue used by production builds                                                                                               |
| `index.html`                                                                                                                                  | `seo:start/end` placeholder (generic title, `noindex, nofollow`)                                                                        |
| `vite.config.js`                                                                                                                              | Plugins; source maps off by default (`VITE_BUILD_SOURCEMAP=hidden` opt-in)                                                              |
| `src/main.jsx`                                                                                                                                | Removes static head tags before render; non-indexable builds keep `noindex`                                                             |
| `vercel.json` (client)                                                                                                                        | `cleanUrls`, security headers, immutable assets, private-path `no-store` + `X-Robots-Tag`                                               |
| Home, listing, product, content, bag, wishlist, checkout, account, auth, 404, preview, product-not-found, design-system and route-error pages | `<PageMeta>` instead of ad-hoc `<title>`/meta. Private pages get `noindex, nofollow`.                                                   |
| `src/state/AuthContext.jsx`, `src/services/product/recentlyViewed.js`                                                                         | Clear recently viewed on sign-out or account switch                                                                                     |
| `src/tests/phase20bSeo.test.jsx` (new)                                                                                                        | 19 tests (SEO, structured data, build output, sitemap, privacy)                                                                         |
| `e2e-live/auth.live.spec.js`                                                                                                                  | Guest test visits a seeded product (the old unseeded slug raced a legitimate 404)                                                       |
| `e2e-live/commerce.live.spec.js`                                                                                                              | Waits for each confirmed quantity step (removes a click race)                                                                           |

No visual change: before/after screenshots of home, listing and story at 1440 and 390 px are
**pixel-identical** (`frontend/artifacts/phase20b/before-*.png`, `after-*.png`). Not touched:
backend, admin, root `frontend/vercel.json`, shared packages, dependencies, hero video, opening
animation, Place Order (still disabled).

## Verification (exact counts)

| Check                                           | Baseline (19C)          | Phase 20B                                                   |
| ----------------------------------------------- | ----------------------- | ----------------------------------------------------------- |
| Client unit tests                               | 331 passed              | **350 passed**, 0 failed (331 + 19 new; stable over 4 runs) |
| Shared unit tests                               | 14 passed               | **14 passed**                                               |
| Live backend browser suite                      | 63 / 0 / 21             | **63 passed / 0 failed / 21 skipped** (final run)           |
| Consolidated mocked browser regression          | 439 / 0 / 227           | **439 passed / 0 failed / 227 skipped**                     |
| ESLint (`frontend`) / Prettier (client sources) | clean                   | clean                                                       |
| `npm audit` (prod and full)                     | —                       | 0 vulnerabilities                                           |
| Main JS                                         | 522.8 / 162.0 kB gzip   | 533.4 / 165.6 kB gzip (+3.6 kB gzip, SEO code)              |
| Source maps / demo photos in build              | 1 public map / 4 photos | 0 / 0                                                       |
| Hero checksums                                  | —                       | unchanged (both files)                                      |
| Lab CWV (mobile, slow 4G, 4× CPU)               | home LCP 2.32 s         | home LCP 2.33 s (within noise)                              |

Accessibility and ten-width overflow are covered by the existing axe and width specs inside the
live (`catalogueA11y`, `commerceA11y`) and mocked suites above.

### Issues found and handled during the phase

- Lazy listing route and a vendor `framework` chunk were each built, measured and **reverted**:
  they added eager requests and bytes without a cold-load gain (performance audit §1).
- The mocked run with the lazy listing route had 5 failures: 3 design-system `noindex` (that page
  relied on the old blanket `noindex`; fixed with `PageMeta`) and 2 hero intro (caused by the lazy
  route; resolved by the revert).
- After the fix, the mocked run still failed the 3 design-system tests: a non-indexable page then
  had two (identical) robots tags. Fixed: there is exactly one robots tag per page in either mode.
- `/products/undefined` in JSON-LD for slug-less items (fixed, tested).
- **Live test race (fixed in the test):** `commerce.live.spec.js:196` ("price, stock and availability
  changes come from the server", desktop) failed in 3 of 6 full runs. It clicked "Increase quantity"
  twice without waiting, so the second click landed while the first server update was pending
  and was ignored. It now waits for each confirmed subtotal (₹2,600, then the unchanged ₹3,900
  assertion). After the fix it passed 6/6 repeats plus the final full run. Product code was not changed.

## Coordination items

- **Codex (backend):** cart, quote and wishlist display data was added after this phase and is
  integrated in the storefront (`FINAL_COMMERCE_INTEGRATION_HANDOVER.md`); a sitemap feed above 2,400 products; confirm the API origin for CSP `connect-src`.
- **Owner:** see the readiness doc, items B1–B7 and I1–I8.

## Cleanup

All preview servers and test processes started here were stopped. The live harness removed its
own disposable MongoDB and `e2e-live/dist/run-*` folders. Scratch builds live only in the
session's temporary directory.

## Documents

`PHASE20B_IMPLEMENTATION_PLAN.md`, `STOREFRONT_SECURITY_AUDIT.md`,
`STOREFRONT_PERFORMANCE_AUDIT.md`, `TECHNICAL_SEO_ARCHITECTURE.md`, `SEO_VALIDATION_REPORT.md`,
`STOREFRONT_PRODUCTION_READINESS.md`, this handover. Artifacts: `frontend/artifacts/phase20b/`.
