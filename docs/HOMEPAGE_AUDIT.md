# Storefront Homepage Audit — Phase 08 Stabilization

Audit Date: **2026-12-10**  
Scope: Complete homepage (`/` — Phases 00 through 08), newsletter signup (`#newsletter`), editorial luxury footer (`#site-footer`), responsive viewports (`320px–1920px`), keyboard navigation, accessibility (`axe-core` WCAG 2.2 AA + best-practice), production build footprints, and lab runtime performance on local `vite preview`.

> [!NOTE]
> All performance figures below are **local Chromium lab measurements** on `vite preview` (`127.0.0.1:4173`, production bundle). They are **not** real-user field Core Web Vitals (CrUX / RUM), which cannot exist before production deployment. Unmeasured historical phase bundle baselines are marked as not recorded rather than estimated.

---

## 1. Creative Departures Requiring Owner Visual Approval

The following Phase 08 design decisions intentionally depart from the initial Phase 08 draft brief to balance visual pacing across the full homepage cadence (`Warm Ivory` → `Soft Sand` → `Warm Ivory` → `Soft Sand` → `Deep Charcoal`). **They have not been redesigned during stabilization and require explicit owner sign-off:**

| Item                         | Original Brief Expectation                   | Implemented Phase 08 Design                                                                                                                                         | Rationale & Contrast Impact                                                                                                                                                  |
| ---------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Footer surface**           | Warm Ivory (`#FAF8F3`) background            | **Deep Charcoal (`#302A24`)** canvas (`SiteFooter.module.css`)                                                                                                      | Creates an architectural bookend below the Soft Sand (`#E9DFD0`) Newsletter band after alternating Ivory/Sand bands across Phases 04–07                                      |
| **Footer wordmark colour**   | Deep Charcoal (`#302A24`) oversized wordmark | **Warm Ivory (`#FAF8F3` at 92% opacity)** wordmark                                                                                                                  | Preserves visual contrast (`~12:1+`) against the Deep Charcoal footer canvas                                                                                                 |
| **Newsletter copy**          | Draft marketing copy                         | **Private Invitations — Letters from the House.** (`homepageNewsletter.js`)                                                                                         | Enforces honest non-transactional preview wording (`"Preview only — newsletter subscriptions are not connected yet, and your email address was not stored or transmitted."`) |
| **Footer link architecture** | Draft link columns                           | **4 domain columns:** `Collections`, `Categories`, `Client Care`, `The House` + Legal bar (`Privacy Policy`, `Terms of Use`, `Cookie Preferences`, `Accessibility`) | Every link maps to an existing route or honest `PreviewPage` (`routes.jsx`), omitting unverified store addresses, phone lines, emails, and unverified social handles         |

---

## 2. Production Bundle Progression

Measured from `vite build` output (`frontend/client/dist`, Node 24.21.0, Vite 8.4.2):

| Milestone                            | Client Main JS (Raw / Gzip)   | Client Main CSS (Raw / Gzip) | Lazy `OpeningOverlay` Chunk                                 | Notes                                                                    |
| ------------------------------------ | ----------------------------- | ---------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| Phase 02 (`PHASE_TRACKER.md`)        | `374.06 kB` / `114.95 kB`     | `41.17 kB` / `7.82 kB`       | Not yet added                                               | Header & navigation baseline                                             |
| Phase 03 (`PHASE_TRACKER.md`)        | `383.93 kB` / `118.30 kB`     | `53.96 kB` / `10.06 kB`      | Not yet added                                               | Hero carousel & video engine                                             |
| Phases 04–05                         | _Not recorded in tracker_     | _Not recorded in tracker_    | _Not recorded_                                              | Omitted to avoid fabricating baselines                                   |
| Phase 06 (before opening refinement) | `404.65 kB` / `125.64 kB`     | `105.21 kB` / `17.32 kB`     | Shared pre-split build                                      | Collections, Occasions, Gifting                                          |
| Phase 07                             | `413.80 kB` / `128.07 kB`     | `116.61 kB` / `18.58 kB`     | Shared pre-split build                                      | Brand Story, Customer Trust, Lifestyle Gallery                           |
| **Phase 08 (Current Build)**         | **`431.18 kB` / `133.93 kB`** | **`131.93 kB` / `21.02 kB`** | **`78.18 kB` / `30.55 kB` JS** (`+4.04 kB` / `1.34 kB` CSS) | Newsletter, `SiteFooter`, `FooterWordmark`, plus lazy GSAP opening split |

- Phase 08 incremental weight over Phase 07: `+17.38 kB` uncompressed (`+5.86 kB` gzip) JS and `+15.32 kB` uncompressed (`+2.44 kB` gzip) CSS.
- `/design-system` chunk and `?hero-media=test` development media switcher remain absent from the shipped production bundle.

---

## 3. Measured Homepage Performance (Production `vite preview`)

Measured on desktop (`1440 × 900`) and mobile (`390 × 844`) Chromium instances against the production build (`127.0.0.1:4173`), separated strictly between **normal repeat visits** (`storefront:opening-seen = '1'`) and the **first-visit opening animation sequence**.

### A. Repeat-Visit Homepage vs First-Visit Opening Sequence

| Scenario                                                    | LCP (Element)                                                      | CLS (Post-Scroll)               | Main-Thread Long Tasks (>= 50ms) | TBT        | DCL / Load        | Scroll Jank (> 24ms frames) |
| ----------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------- | -------------------------------- | ---------- | ----------------- | --------------------------- |
| **Desktop Repeat Visit — Cold Cache (`1440×900`)**          | **`300 ms`** (`hero-video`)                                        | **`0.0005`** (`0.0003` initial) | **`0`** (`max: 0 ms`)            | **`0 ms`** | `58 ms` / `58 ms` | `0 / 107 frames`            |
| **Desktop Repeat Visit — Warm Cache (`1440×900`)**          | **`72 ms`** (`hero-video`)                                         | **`0.0003`** (`0` initial)      | **`0`** (`max: 0 ms`)            | **`0 ms`** | `9 ms` / `9 ms`   | `0 / 108 frames`            |
| **Mobile Repeat Visit — Cold Cache (`390×844`)**            | **`124 ms`** (`hero-video`)                                        | **`0.0023`** (`0.0023` initial) | **`0`** (`max: 0 ms`)            | **`0 ms`** | `29 ms` / `29 ms` | `0 / 107 frames`            |
| **Desktop First Visit — With Opening Overlay (`1440×900`)** | **`108 ms`** (`hero-poster` behind cover; handover at `12,613 ms`) | **`0.0005`** (`0.0003` initial) | **`0`** (`max: 0 ms`)            | **`0 ms`** | `45 ms` / `45 ms` | `0 / 107 frames`            |

### B. Network Requests, Asset Transfer & Opening Animation Overhead

| Metric                                  | Desktop Repeat (Cold)                                               | Desktop Repeat (Warm)      | Mobile Repeat (Cold)                                                | Desktop First Visit (Opening)                 | Opening Overhead Delta                                                                           |
| --------------------------------------- | ------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Initial requests (before scroll)**    | `20`                                                                | `20`                       | `21`                                                                | `26`                                          | **`+6` requests** (lazy GSAP chunk, CSS, `Montserrat 400`, 3 extra opening photos before scroll) |
| **Total initial transfer**              | `3,129.1 KB`                                                        | `2,004.3 KB`               | `2,736.1 KB`                                                        | `3,978.6 KB`                                  | **`+849.5 KB`** initial cold transfer                                                            |
| **JS transfer / decoded**               | `133.0 KB` / `431.5 KB` (`1` req)                                   | `0.3 KB` cached            | `133.0 KB` / `431.5 KB` (`1` req)                                   | `163.5 KB` / `509.4 KB` (`2` reqs)            | **`+30.5 KB`** transfer (`OpeningOverlay` GSAP chunk)                                            |
| **CSS transfer / decoded**              | `21.3 KB` / `132.6 KB` (`1` req)                                    | `0.3 KB` cached            | `21.3 KB` / `132.6 KB` (`1` req)                                    | `22.9 KB` / `136.5 KB` (`2` reqs)             | **`+1.6 KB`** transfer (`OpeningOverlay` styles)                                                 |
| **Hero film (Cloudinary MP4)**          | `2,046.7 KB` (`1` req)                                              | `2,046.7 KB` (range/media) | `1,626.9 KB` (`540×960` portrait crop)                              | `2,046.7 KB` (`1` req)                        | `0 KB` delta (loaded beneath overlay)                                                            |
| **Initial images (before scroll)**      | `903.7 KB` (`12` WebPs)                                             | `3.6 KB` (304/cache)       | `920.9 KB` (`13` WebPs)                                             | `1,722.4 KB` (`15` WebPs)                     | **`+818.7 KB`** (`intro-01..05` eager decode)                                                    |
| **All homepage images (post-scroll)**   | `1,754.8 KB` (`23` WebPs)                                           | `875.9 KB`                 | `1,714.0 KB` (`23` WebPs)                                           | `2,479.6 KB` (`25` WebPs)                     | **`+724.8 KB`** cumulative opening image weight                                                  |
| **Loaded web fonts (`document.fonts`)** | `4` requests (`98.7 KB`): `Marcellus 400`, `Inter 400`, `Inter 500` | `4` reqs cached            | `4` requests (`98.7 KB`): `Marcellus 400`, `Inter 400`, `Inter 500` | `5` requests (`117.8 KB`): + `Montserrat 400` | **`+1` font file (`19.1 KB`)** for opening overlay counter                                       |

**Audit Observations:**

- Every viewport exhibited **zero** long main-thread tasks (`tbtMs = 0`), **zero** dropped >24ms animation frames during full-page scroll (`107–108` continuous rAF frames), and near-zero cumulative layout shift (`0.0003–0.0023`).
- Repeat visitors incur **zero** `OpeningOverlay` JS/CSS/font/image cost because `OpeningOverlay` is code-split behind dynamic import and skipped immediately when `storefront:opening-seen` is present.
- Note for Phase 20 performance audit: `12–13` below-the-fold WebPs still fall within Chromium's native `<img loading="lazy">` distance margin on initial page load (`~904 KB`); switching section cards further down the page cleanly continues without layout shift once above-the-fold images finish.

---

## 4. Responsive, Keyboard Navigation & Accessibility Verification

### A. Responsive Viewport Audit (`10` Widths Verified)

Verified via Playwright E2E assertions ([phase08.spec.js](file:///Users/venkatesh/Jwellery/frontend/tests/e2e/phase08.spec.js)) across **`320px`, `375px`, `390px`, `430px`, `480px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`**:

- **Horizontal Overflow (`scrollWidth <= innerWidth`):** **0 px overflow** across all 10 viewports.
- **Newsletter Form:** Clean 2-column editorial band on `>= 1024px`, full-width single-row input + button on `480–1023px`, stacked full-width input + `Subscribe` button on `< 480px` (`320, 375, 390, 430px`). Fixed initial mobile flex-basis height stretch caught during screenshot review by moving `.controlRow` to CSS Grid.
- **Footer Navigation & Wordmark:** 4 architectural link columns on `>= 768px`; clean WAI-ARIA `<Accordion>` disclosures on `< 768px` (`320, 375, 390, 430px`) with redundant double separator removed above legal links; `SIGMA` Marcellus `400` wordmark scales cleanly from edge to edge without clipping at `320px` through `1920px`.

### B. Keyboard Navigation & Accessibility (`axe-core` WCAG 2.2 AA)

- **Landmarks & Heading Hierarchy:** Verified exact single-landmark structure on `/`: `1` `<header>` (`banner`), `1` `<main>` (`main-content`), `1` `<footer>` (`contentinfo`), and `1` `<h1>` (`Elegance Beyond Time.`).
- **Tab Order & Focus Visibility:** Verified visible `>= 2px` outline rings across all interactive homepage elements: `#newsletter` input → `Subscribe` button → `Privacy Policy` link → footer navigation links (`--color-focus-ring: var(--color-ivory)` providing `13.35:1` focus indicator contrast against Deep Charcoal `#302A24`).
- **Mobile Footer Accordions:** Verified `Enter` and `Space` toggle `aria-expanded` (`false` ↔ `true`), reveal semantic lists cleanly, and enforce `inert` on collapsed panels so hidden links never enter Tab order.
- **`axe-core` Scan Results (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`):** **0 violations** on `#newsletter` and `#site-footer` at `1440px` and `390px` (both collapsed and expanded mobile accordion states), and **0 violations** across Phases 00–08 homepage sections (`a11y.spec.js`, `phase06.spec.js`, `phase07.spec.js`, `phase08.spec.js`).

### C. Newsletter Privacy & Preview Behaviour Check

- Verified empty submit and malformed email trigger accessible `role="alert"` messages tied via `aria-describedby` + `aria-invalid="true"`.
- Verified valid input displays `"Preview only — newsletter subscriptions are not connected yet, and your email address was not stored or transmitted."` (`role="status"`). Zero data is stored in `localStorage`, `sessionStorage`, cookies, or transmitted over the network.

---

## 5. Hero Regression Coordination Handover (For Claude)

During the full Phase 08 regression run (`PW_REUSE_SERVERS=1 npx playwright test --trace=off --workers=1`), **237 tests passed**, **151 skipped by design**, and **11 failed** — all 11 inside [tests/e2e/hero.spec.js](file:///Users/venkatesh/Jwellery/frontend/tests/e2e/hero.spec.js) following concurrent hero modifications made in [heroCampaign.js](file:///Users/venkatesh/Jwellery/frontend/client/src/config/heroCampaign.js) (`Dec 10 22:09`). Antigravity left all hero and opening animation files completely untouched.

| Failing Test (`tests/e2e/hero.spec.js`)                                                               | Failing Projects                               | Expected by Test                                                                                                             | Actual Runtime Behaviour                                                                                                                                                          | Suspected Cause & Relevant Source Files                                                                                                                     | Assessment                                                                       |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `cycles through all four campaigns with stable height, accessible controls and keyboard nav` (`:153`) | `mobile-390`, `tablet-768`, `desktop-1440` (3) | Expects `[data-testid="hero-carousel-controls"]` showing `01` / `04` and clicking `Next campaign slide` through 4 slides     | `hero-carousel-controls` does not exist in DOM                                                                                                                                    | `heroCampaign.js` (`L123`) changed `heroSlides` export to `[heroCampaigns[0]]` (single film, carousel disabled)                                             | **Outdated test expectation** (matches intended single-film hero)                |
| `supports horizontal touch swipe gestures on mobile` (`:197`)                                         | `mobile-390`, `tablet-768` (2)                 | Touch swipe switches slide from `signature` to `everyday-gold` (`Made to Be Worn.`)                                          | Remains on `signature` slide                                                                                                                                                      | `heroSlides` length is `1` (`heroCampaign.js` `L123`), so `CinematicHero` disables carousel swipe switching                                                 | **Outdated test expectation**                                                    |
| `Slide 01 plays real trimmed MP4 campaign video muted inline and stops on Slide 02` (`:283`)          | `mobile-390`, `tablet-768`, `desktop-1440` (3) | Expects `video.currentSrc` matching `/hero-campaign-desktop/` or `/hero-campaign-mobile/` AND clicking `Next campaign slide` | `video.currentSrc` is Cloudinary URL (`https://res.cloudinary.com/l3pmzxtd/.../vidssave.com_Tiffany_Co._Blue_Book_2025__Sea_of_Wonder_720P.mp4`); no `Next campaign slide` button | `heroCampaign.js` (`L15–22`) migrated video delivery from local Vite MP4 imports to Cloudinary `so_3.0,eo_20.0` URLs; `heroSlides` is single-slide (`L123`) | **Outdated test expectations** (both CDN video source & single-slide navigation) |
| `copy keeps WCAG contrast across all four slides` (`:309`)                                            | `mobile-390`, `tablet-768`, `desktop-1440` (3) | Loops 4 slides clicking `Next campaign slide` between contrast checks                                                        | Slide 1 passes WCAG contrast (`>= 3.0` headline, `>= 4.5` eyebrow/supporting), then times out at `60s` waiting for `Next campaign slide`                                          | Same single-slide change (`heroSlides = [heroCampaigns[0]]` in `heroCampaign.js` `L123`)                                                                    | **Outdated test expectation**                                                    |

**Summary for Claude:** Zero functional regressions detected in `heroCampaign.js` video playback, mute/autoplay state, or Slide 01 contrast. Update `tests/e2e/hero.spec.js` assertions to match either single-film Cloudinary delivery or re-enable multi-slide `heroCampaigns` if carousel navigation is restored.

---

## 6. Remaining Production Blockers (Before Phase 09 / Production Launch)

1. **Owner visual approval** of Phase 08 creative departures (§1) and Phases 04–07 section sign-off (`PHASE_TRACKER.md`).
2. **Claude integration & verification of the 4 owner-supplied opening HD photographs** (`intro-06`, `intro-06-mobile`, `intro-07`, `intro-07-mobile` — see [PHOTOGRAPHY_BACKLOG.md](file:///Users/venkatesh/Jwellery/frontend/docs/PHOTOGRAPHY_BACKLOG.md)).
3. **Claude update of `tests/e2e/hero.spec.js`** for Cloudinary hero URLs and single-slide vs carousel configuration (§5).
4. **Placeholder photography & business copy backlog** (`B1–B14` in `PROJECT_REQUIREMENTS.md` & `PHOTOGRAPHY_BACKLOG.md`): temporary brand name `"SIGMA"`, Phase 06 gifting/bridal studio replacements, Phase 07 craftsmanship & lifestyle replacements, fabricated product inventory metadata/prices (`data/mock/catalogue.js`).
5. **External Hero CDN Video Dependency:** `heroCampaign.js` currently streams Slide 01 video from Cloudinary (`res.cloudinary.com/l3pmzxtd/.../vidssave.com_Tiffany_Co._Blue_Book_2025__Sea_of_Wonder_720P.mp4`). Before public launch, confirm brand licensing and first-party/production CDN hosting + CORS/CSP rules (Phase 20).
6. **Backend Connection (Phases 14–19):** Newsletter subscription endpoint, catalogue/cart/wishlist persistence, customer accounts, payments, and order management remain preview-only UI.
