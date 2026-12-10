# Phase Tracker

Statuses: `NOT_STARTED` · `IN_PROGRESS` · `BLOCKED` · `READY_FOR_REVIEW` · `APPROVED` (set only after explicit user approval).

| Phase | Name                                   | Status                                  | Notes                                                             |
| ----- | -------------------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| 00    | MERN project foundation                | **APPROVED (technical implementation)** | Approved 2026-12-10. Local commit DEFERRED; remote CI NOT RUN     |
| 01    | Complete design system                 | **READY_FOR_REVIEW**                    | 2026-12-10. Closure done; awaiting visual approval                |
| 02    | Navigation and header                  | **APPROVED to proceed**                 | Per the Phase 03 brief (2026-12-10)                               |
| 03    | Hero section                           | **APPROVED (owner video locked)**       | 2026-12-10. Trimmed campaign MP4 film approved on Slide 01        |
| 04    | Categories and product cards           | **READY_FOR_REVIEW**                    | 2026-12-10. Shop by Category below hero + ProductCard/QuickView   |
| 05    | New arrivals and bestsellers           | **READY_FOR_REVIEW**                    | 2026-12-10. New Arrivals carousel + Bestsellers split             |
| 06    | Collections, occasions and gifting     | **READY_FOR_REVIEW**                    | 2026-12-10. Featured Collections, Occasions, Gifting editorial    |
| 07    | Brand story, trust and social gallery  | **READY_FOR_REVIEW**                    | 2026-12-10. Brand Story, Customer Trust & Lifestyle Gallery       |
| 08    | Newsletter, footer and homepage audit  | **READY_FOR_REVIEW**                    | 2026-12-10. Newsletter, editorial footer, wordmark & full audit   |
| 09    | Product listing and search             | **READY_FOR_REVIEW**                    | 2026-12-10. Shared discovery routes, filters, sort, search & URLs |
| 10    | Product details page                   | NOT_STARTED                             |                                                                   |
| 11    | Wishlist and shopping bag              | NOT_STARTED                             |                                                                   |
| 12    | Checkout and customer account UI       | NOT_STARTED                             |                                                                   |
| 13    | Supporting website pages               | NOT_STARTED                             |                                                                   |
| 14    | Backend database and API foundation    | NOT_STARTED                             |                                                                   |
| 15    | Authentication and authorization       | NOT_STARTED                             |                                                                   |
| 16    | Product, category and inventory APIs   | NOT_STARTED                             |                                                                   |
| 17    | Orders, payments and shipping          | NOT_STARTED                             |                                                                   |
| 18    | Admin dashboard                        | NOT_STARTED                             |                                                                   |
| 19    | Frontend and backend integration       | NOT_STARTED                             |                                                                   |
| 20    | Security, SEO and performance audit    | NOT_STARTED                             |                                                                   |
| 21    | Complete testing and production launch | NOT_STARTED                             |                                                                   |

## Enhancement: premium cinematic opening experience — READY_FOR_REVIEW (2026-12-10, motion refinement applied)

Not approved: owner review of the recordings and the final Antigravity photography is required.
Not committed, pushed, merged or deployed.

| Item               | Result                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Reference fidelity | Same timeline (timings, easings, order) as the supplied `script.js`; key frames side by side in `artifacts/opening/` |
| Presets            | cinematic (default; exit 10.3s, site revealed 11.6s, per-stage tuned) and reference ≈13.6s (`?intro=reference`, DEV) |
| Photography        | 7 slots TEMPORARY (existing homepage WebPs, 566 KB desktop set); manifest `client/src/assets/intro/README.md`        |
| Bundle             | main JS 413.59 → 418.74 KB (gzip 128.02 → 130.10); lazy `OpeningOverlay` 76.14 KB (gzip 29.87) + CSS 3.54 KB         |
| Hero videos        | SHA-256 identical before/after (desktop `a6ae6b3e…1997`, mobile `3b50860e…1184`)                                     |
| Tests              | lint, format, unit 164 (client 145), build pass; Playwright 240 passed, 147 skipped (capture/per-project), 0 failed  |

## Phase 00 verification (closure audit 2026-12-10, macOS, Node 24.21.0, npm 11.19.0)

Final results are recorded in CHANGELOG.md and the closure report.

| Check                                   | Command                        | Result                                                                            |
| --------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------- |
| Reproducible install                    | `npm ci`                       | PASS                                                                              |
| Dependency audit                        | `npm audit`                    | PASS, 0 vulnerabilities (point-in-time)                                           |
| Lint                                    | `npm run lint`                 | PASS                                                                              |
| Format                                  | `npm run format:check`         | PASS                                                                              |
| Unit + API tests (mocked DB)            | `npm run test`                 | PASS, 72/72 (shared 11, client 7, admin 5, server 49)                             |
| Builds                                  | `npm run build`                | PASS (client + admin)                                                             |
| Browser smoke                           | `npm run test:e2e`             | PASS, 32 passed, 4 skipped by design (API checks run in the desktop project only) |
| Live MongoDB (opt-in suite)             | `npm run test:db -w server`    | PASS, 5/5 against a temporary local mongod 8.2.6, `jewellery_test`                |
| Live MongoDB (manual recovery scenario) | real API + mongod stop/restart | PASS: 200 → 503 → auto-reconnect → 200, graceful close                            |
| Remote CI                               | GitHub Actions                 | **NOT_RUN**: no remote repository; nothing pushed                                 |

## Phase 00 status of record (2026-12-10)

| Item                      | Status                                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Technical implementation  | **APPROVED**                                                                                                                                                                     |
| Live MongoDB verification | **PASS** (temporary local mongod 8.2.6, `jewellery_test`; see TESTING_STRATEGY.md §2)                                                                                            |
| Automated tests           | **109 passed, 4 intentionally skipped** (72 Vitest unit/API + 32 Playwright + 5 opt-in live MongoDB; the 4 skips are the real-API Playwright checks outside the desktop project) |
| Dependency security audit | **0 reported vulnerabilities** (`npm audit`, 2026-12-10)                                                                                                                         |
| Semantic colours          | **APPROVED** (ADR-020)                                                                                                                                                           |
| Local Git commit          | **DEFERRED**: awaiting the Git identity and repository from the project owner (ADR-021)                                                                                          |
| Remote CI                 | **NOT RUN**: no remote repository yet                                                                                                                                            |
| Production deployment     | **NOT STARTED**                                                                                                                                                                  |

Remaining for later phases: business decisions B1–B14 (PROJECT_REQUIREMENTS.md §3, with B1 brand name needed by Phase 01–02), and live MongoDB in CI or shared environments (Phase 14).

## Phase 01 verification (2026-12-10, macOS, Node 24.21.0, npm 11.19.0, new frontend/ + backend/ layout)

| Check                  | Command (folder)                                  | Result                                                                                             |
| ---------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Install                | `npm install` (frontend, backend)                 | PASS                                                                                               |
| Dependency audit       | `npm audit` (frontend, backend)                   | PASS, 0 vulnerabilities each (point-in-time)                                                       |
| Lint                   | `npm run lint` (both)                             | PASS                                                                                               |
| Format                 | `npm run format:check` (both)                     | PASS                                                                                               |
| Unit / component / API | `npm run test` (both)                             | PASS, 132 run: shared 13 (+1 parity), client 64, admin 5, backend 49                               |
| Builds                 | `npm run build` (frontend)                        | PASS (client + admin). Design-system route and chunk absent from the production JS                 |
| Browser tests          | `E2E_*_PORT=… npm run test:e2e` (frontend)        | PASS, 111 passed, 21 skipped by design, incl. 36 axe/keyboard tests (TESTING_STRATEGY.md §2a)      |
| Responsive widths      | 320, 390, 480, 768, 1024, 1280, 1440, 1920        | PASS, no horizontal overflow                                                                       |
| Screenshot review      | `CAPTURE=1` capture spec (46 images, git-ignored) | Reviewed. Fixed: card label collision on narrow cards, sticky toolbar on phones, placeholder crops |
| Backend isolation      | copy of `backend/` alone: `npm ci`, test, start   | PASS: 0 vulnerabilities, 49/49, `/health` 200 (ADR-029)                                            |
| Frontend isolation     | copy of `frontend/` alone: `npm ci`, test, build  | PASS (parity test skipped without backend)                                                         |
| Real fonts             | type-specimen e2e + `document.fonts.check()`      | PASS: Marcellus 400, Inter 400/500/600, `₹`                                                        |
| Live MongoDB           | not required (frontend-only phase)                | NOT RUN                                                                                            |
| Remote CI              | GitHub Actions                                    | NOT RUN: no remote repository                                                                      |

## Phase 01 status of record

| Item                     | Status                                                                    |
| ------------------------ | ------------------------------------------------------------------------- |
| Implementation           | **READY_FOR_REVIEW** (not approved)                                       |
| Functional colour tokens | **APPROVED** 2026-12-10 (ADR-025)                                         |
| Video footage            | **NOT AVAILABLE**: states shown as labelled test states; no asset created |
| Local Git commit         | **DEFERRED** (ADR-021)                                                    |
| Remote CI / deployment   | **NOT RUN / NOT STARTED**                                                 |

## Phase 02 verification (2026-12-10, macOS, Node 24.21.0, npm 11.19.0)

| Check            | Command (folder)                                    | Result                                                           |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| Lint / format    | `npm run lint`, `npm run format:check` (frontend)   | PASS                                                             |
| Unit / component | `npm run test` (frontend)                           | PASS, 114: shared 14, client 95, admin 5                         |
| Build            | `npm run build` (frontend)                          | PASS; no design-system code in production JS                     |
| Dependency audit | `npm audit` (frontend)                              | PASS, 0 vulnerabilities; no new dependencies                     |
| Browser tests    | `PW_REUSE_SERVERS=1 npx playwright test` (frontend) | PASS, 145 passed, 47 skipped by design (TESTING_STRATEGY.md §2b) |
| Accessibility    | axe in `a11y.spec.js` (all projects)                | PASS, 0 violations, no rules disabled                            |
| Visual review    | `CAPTURE=1` navigation capture spec                 | 25 screenshots and 4 recordings reviewed                         |
| Backend          | not touched                                         | n/a                                                              |

## Phase 02 status of record

| Item                                        | Status                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| Implementation                              | **READY_FOR_REVIEW** (not approved)                                           |
| Brand name                                  | TEMPORARY "SIGMA" (`config/brand.js`), pending B1                             |
| Navigation content                          | TEMPORARY and illustrative (`config/navigation.js`)                           |
| Menu imagery                                | Original illustrative SVG artwork; **licensed photography pending** (ADR-034) |
| Category/product/account/wishlist/bag pages | Honest preview pages (ADR-033); built in later phases                         |
| Homepage hero                               | Implemented in Phase 03                                                       |
| Local Git commit                            | **DEFERRED** (ADR-021)                                                        |

## Phase 03 verification (2026-12-10, macOS, Node 24.21.0, npm 11.19.0)

| Check            | Command (folder)                                    | Result                                                                                                                                                                                                                                               |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint / format    | `npm run lint`, `npm run format:check` (frontend)   | PASS                                                                                                                                                                                                                                                 |
| Unit / component | `npm run test` (frontend)                           | PASS, 133: shared 14, client 114 (+19), admin 5                                                                                                                                                                                                      |
| Build            | `npm run build` (frontend)                          | PASS; the test-media switch is absent from production JS                                                                                                                                                                                             |
| Bundle           | Phase 02 → Phase 03 client build                    | JS 374.06 → 383.93 KB (gzip 114.95 → 118.30); CSS 41.17 → 53.96 KB (gzip 7.82 → 10.06); posters 13 KB + 8 KB (one loads)                                                                                                                             |
| Dependency audit | `npm audit` (frontend)                              | PASS, 0 vulnerabilities; no new dependencies                                                                                                                                                                                                         |
| Browser tests    | `PW_REUSE_SERVERS=1 npx playwright test` (frontend) | PASS, 180 passed, 57 skipped by design (TESTING_STRATEGY.md §2c)                                                                                                                                                                                     |
| Accessibility    | axe, all projects                                   | PASS, 0 violations (hero playing, paused, failed media, reduced motion)                                                                                                                                                                              |
| Lab performance  | production `vite preview`, Playwright, 3 runs each  | Desktop: CLS 0, no long tasks, 60 fps during the entrance. Mobile (4× CPU, ~1.6 Mbps, 150 ms): LCP 520–592 ms (poster), CLS 0.0018, no long tasks, 60 fps. These are local measurements on repeat loads (warm cache), **not** field Core Web Vitals. |
| Real playback    | synthetic WebM clip in Chromium                     | Verified decoding, autoplay, pause, resume and off-screen pause. **Campaign footage not verified: none exists.**                                                                                                                                     |
| Backend          | not touched                                         | n/a                                                                                                                                                                                                                                                  |

## Phase 03 status of record

| Item                            | Status                                                                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Technical implementation        | **READY_FOR_REVIEW** (not approved)                                                                  |
| Final cinematic visual approval | **PENDING**: needs licensed campaign footage (desktop 16:9, portrait 9:16; 12–18s; H.264 MP4 + WebM) |
| Hero media                      | Original illustrative WebP posters; `video: null`; synthetic test clips used only in tests           |
| Hero copy                       | TEMPORARY, from the Phase 03 brief (`config/heroCampaign.js`)                                        |
| CTA destination                 | Honest preview page `/collections/signature`                                                         |
| Local Git commit                | **DEFERRED** (ADR-021)                                                                               |
