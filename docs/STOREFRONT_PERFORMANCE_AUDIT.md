# Storefront performance audit (Phase 20B)

Status: **READY_FOR_REVIEW**. Every number below was measured in this phase. Raw data is in
`frontend/artifacts/phase20b/`.

## 1. Bundle: before and after

Vite 8 (Rolldown) production build. Sizes as reported by Vite (gzip level matches Vite's report).

| Chunk                      | Before (Phase 19C) raw / gzip | After (Phase 20B) raw / gzip | Change                                                          |
| -------------------------- | ----------------------------- | ---------------------------- | --------------------------------------------------------------- |
| Main `index-*.js`          | 522.81 / 162.00 kB            | 533.38 / 165.57 kB           | +10.6 / +3.6 kB: SEO metadata, route SEO data, JSON-LD builders |
| `OpeningOverlay` (lazy)    | 78.68 / 30.72 kB              | 78.59 / 30.65 kB             | unchanged; GSAP opening untouched                               |
| `ProductDetailPage` (lazy) | 33.40 / 10.80 kB              | 32.85 / 10.52 kB             | −0.5 kB (removed the old head code)                             |
| `account` (lazy)           | 32.26 / 9.70 kB               | 32.16 / 9.66 kB              | ≈                                                               |
| `CheckoutPage` (lazy)      | 14.66 / 4.66 kB               | 14.57 / 4.61 kB              | ≈                                                               |
| Main CSS                   | 147.20 / 23.24 kB             | 147.20 / 23.26 kB            | unchanged                                                       |
| Public source map          | 2,389.91 kB                   | **none**                     | removed (security SF1)                                          |
| Demo product photographs   | 4 files                       | **0**                        | removed (security SF4)                                          |

### Main-chunk composition (source-map attribution, 531.8 kB)

| Origin                | Bytes    | Share |
| --------------------- | -------- | ----- |
| `react-dom`           | 206.6 kB | 39%   |
| `react-router`        | 100.3 kB | 19%   |
| homepage components   | 23.5 kB  | 4%    |
| navigation            | 17.6 kB  | 3%    |
| catalogue services    | 15.3 kB  | 3%    |
| `listingConfigs.js`   | 11.1 kB  | 2%    |
| everything else (app) | ≈ 157 kB | 30%   |

58% of the main chunk is framework code that cannot be removed without changing frameworks.

### Optimizations tried and **rejected on evidence**

| Attempt                                             | Result                                                                                                                                                                                                                                          | Decision     |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Lazy-load `ProductListingPage`                      | Main −409 kB raw, but shared code split into eager chunks. Homepage requests rose 17 → 29, and warm mobile FCP was ≈ +300 ms. A mocked e2e test (hero → listing → home) also showed that a fast click during chunk load cancels the navigation. | **Reverted** |
| `framework` vendor chunk (react, react-dom, router) | Rolldown then carved shared modules into small eager chunks. Eager JS+CSS rose 183.5 → 191.9 kB gzip, requests 17 → 24, and there was no cold LCP gain. Its only benefit, cache reuse across deploys, does not outweigh a worse first visit.    | **Reverted** |

The Rolldown ">500 kB chunk" warning remains. It was not silenced, so the size stays visible.
Recommended next step (not done, needs a product decision): render the homepage's below-the-fold
sections lazily behind an intersection observer. That is the largest remaining app-owned piece of
the main chunk.

## 2. Lab measurements (Core Web Vitals proxies)

Method: `vite preview` of each build on an isolated port, then Playwright Chromium in a new context
per run. Median of 3 runs. Cold = empty cache; warm = reload in the same context.

- Desktop: 1440×900, no throttling.
- Mobile: 390×844, 150 ms RTT, 1.6 Mbps down / 750 kbps up, 4× CPU slowdown.
- The live API is not running, so catalogue data does not load (the same for both builds). Whether
  the Cloudinary hero film loaded was not recorded separately.
- `vite preview` sends no `immutable` caching, so warm runs revalidate every file. Production
  warm loads will be faster.

Baseline measured twice (`before`, `before2`) to show run-to-run noise.

| Profile | Path          | Mode | FCP before / before2 / after (ms) | LCP before / before2 / after (ms) | CLS after | Requests before → after |
| ------- | ------------- | ---- | --------------------------------- | --------------------------------- | --------- | ----------------------- |
| mobile  | `/`           | cold | 1584 / 1372 / 1392                | 2324 / 2340 / **2328**            | 0.005     | 17 → 16                 |
| mobile  | `/`           | warm | 1032 / 972 / 1084                 | 1160 / 1112 / 1224                | 0.0024    | 17 → 17                 |
| mobile  | `/shop/rings` | cold | 1532 / 1348 / 1364                | 1768 / 1504 / **1528**            | 0.0179    | 10 → 9                  |
| mobile  | `/shop/rings` | warm | 464 / 400 / 392                   | 668 / 568 / 576                   | 0.0008    | 10 → 9                  |
| desktop | `/`           | cold | 140 / 64 / 100                    | 140 / 72 / 108                    | 0.0007    | 28 → 27                 |
| desktop | `/shop/rings` | cold | 132 / 56 / 84                     | 148 / 64 / 92                     | 0.0011    | 11 → 10                 |

**Result:** Phase 20B is performance-neutral. The differences sit inside the ±200 ms noise between
the two baseline runs. Mobile LCP is about 2.3 s (cold, slow 4G), under the 2.5 s "good" threshold
in lab conditions. One fewer request per page because the demo photos are gone. CLS stays well under 0.1.
These are **lab** numbers. Field Core Web Vitals need real-user data after launch.

## 3. Opening experience

The opening animation (`OpeningOverlay`, GSAP) and its counter typography were **not modified**
(frozen by the owner on 2026-12-10). It loads as a separate lazy chunk (30.7 kB gzip) on first visit
per session, unchanged. The hero video files are unchanged (checksums below) and served from
Cloudinary. The local mp4 files are not emitted into the build.

| File                        | SHA-256 (before = after)                                           |
| --------------------------- | ------------------------------------------------------------------ |
| `hero-campaign-desktop.mp4` | `a6ae6b3eb6820c14fc75fb393b65fe0f7c35d21836e37b76b7cb3b597ddf1997` |
| `hero-campaign-mobile.mp4`  | `3b50860efa26d744e9e5039867010f68b95bfe916bbcf2ee48747b4fe75f1184` |

## 4. Fonts and images

- Fonts are self-hosted WOFF2 subsets: Marcellus 400 (latin, latin-ext), Inter 400/500/600
  (latin, latin-ext), Montserrat 400 (opening counter only), all with `font-display: swap` and
  unicode ranges. There are no external font requests. **Unchanged** (typography protected).
- Images: hero posters are local WebP. Catalogue images come from the API media host. No image was
  re-encoded or upscaled. The only image change is the removal of the four orphaned demo
  photographs from the build.

## 5. Requests and caching

- `/assets/*` is content-hashed and now served `Cache-Control: public, max-age=31536000, immutable`.
- The catalogue request cache is bounded: at most 60 entries, each fresh for 60 s. Failures are never
  cached, and a 404 is cached as `null` for the same window. Loads are de-duplicated. This was
  reviewed and kept. It is not used for bag, checkout or account requests, which are `no-store`. No
  polling was added.
