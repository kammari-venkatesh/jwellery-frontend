# Testing Strategy

## 1. Layers

| Layer                     | Tool                                                                  | Location                                                  | Runs with                                                                   |
| ------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| Shared unit               | Vitest (node)                                                         | `frontend/shared/tests/`                                  | `npm run test`                                                              |
| Frontend unit/component   | Vitest (jsdom) + React Testing Library + user-event                   | `frontend/client/src/tests/`, `frontend/admin/src/tests/` | `npm run test`                                                              |
| Backend unit              | Vitest (node) with injected fakes                                     | `backend/src/tests/*.test.js`                             | `npm run test`                                                              |
| API integration           | Vitest + Supertest against `createApp()` (no port, no DB)             | `backend/src/tests/*.api.test.js`                         | `npm run test`                                                              |
| Browser smoke / E2E       | Playwright (Chromium)                                                 | `frontend/tests/e2e/*.spec.js`                            | `npm run test:e2e`                                                          |
| Live database integration | Vitest + Supertest against a **real** local MongoDB (opt-in, guarded) | `backend/src/tests/live/*.live.test.js`                   | `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/jewellery_test npm run test:db` |

## 2. Phase 00 coverage

**Shared (11):** each approved colour token equals its approved HEX, semantic mapping, font families, and API client success, error, network and invalid-response paths.

**Client (7) and admin (5)** (the client foundation-screen tests were replaced by storefront tests in Phase 02, §2b): foundation screen renders, root route, unknown route → not-found → link back home, skip link, error boundary renders the fallback (and children when healthy), all palette names and HEX values present, API/DB status states.

**Server (49):**

- env: defaults, empty-as-unset, 7 invalid-value cases, production requires `MONGODB_URI` and https origins, errors never echo values.
- production mode: error responses contain only `code`, `message` and `details` (no stacks). Server-side error logs redact MongoDB credentials.
- health: 200 plus exact contract, request ID header and body match, independent of the DB.
- ready: 200 when the check passes, 503 when the DB is down, 503 when the check throws (and no leaked URI), 503 when no check is wired.
- 404 contract (API, other version, non-API path), request ID reuse and sanitisation, CORS (allowed storefront, admin preflight, rejected origin, no-origin), Helmet headers, invalid JSON → 400, oversized body → 413, rate limit → 429 with probes exempt, error handler hides internals, Zod → 400 with details.
- database lifecycle with a **mocked driver**: no URI, connect options, failure propagation, health true only when connected and pinging, false when disconnected, connecting, ping failing or ping hanging, and disconnect behaviour. URI credential redaction.
- graceful shutdown: order (server then DB), runs once, exit code on failure.

**E2E (Chromium at 390×844, 768×1024 and 1440×900):** storefront and admin load. No console or page errors (auto-fixture fails the test on any). No horizontal overflow. Marcellus 400 and Inter 400/500/600 reach `loaded` and headings compute to Marcellus. The Inter latin-ext face loads for ₹. Exact colour tokens and body background. 404 → home navigation. Skip link is the first tab stop. Real API health through the Vite proxy, and readiness returning 200 or 503 consistently with its body.

UI e2e tests **mock** `/health` and `/ready` so they are deterministic. The real API path is covered once in `api.spec.js`.

**Live MongoDB (5, opt-in, not in the default suite or CI):** connect → `/ready` 200; disconnect → 503; reconnect → 200; graceful shutdown closes the HTTP server and the Mongo connection (exit 0); unreachable server → `connect()` rejects within the selection timeout and health reports false. The suite **refuses** any non-loopback host or any database name not ending in `_test`.

**Manual live scenario (Phase 00, 2026-12-10)**, with the real API process and a temporary local `mongod` 8.2.6 on 127.0.0.1:27999:

| Step                                              | Result                                                                                    |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Start the API with `MONGODB_URI=…/jewellery_test` | `MongoDB connected`, `/ready` → **200**                                                   |
| Stop `mongod` (by its PID)                        | `MongoDB disconnected`, `/ready` → **503**, `/health` stays 200                           |
| Restart `mongod`                                  | Driver auto-reconnected (`MongoDB reconnected`), `/ready` → **200** after ~9 s            |
| `SIGTERM` to the API                              | `Shutting down` → `MongoDB connection closed` → `Shutdown complete`, exit 0               |
| Start with an unreachable URI (development)       | `Initial MongoDB connection failed`, continues, `/ready` → 503. Password absent from logs |
| Same in production mode                           | Exit code 1 (fail fast)                                                                   |

How to repeat with any local MongoDB:

```bash
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/jewellery_test npm run test:db
```

For the recovery scenario, run the API with `MONGODB_URI=mongodb://127.0.0.1:27017/jewellery_test`, poll `/api/v1/ready`, then stop and restart your own MongoDB process.

**Skipped tests in `npm run test:e2e`:** the 2 tests in `api.spec.js` run only in the `desktop-1440` project (4 skips across `mobile-390` and `tablet-768`). They exercise the real API over HTTP, which doesn't depend on viewport, so repeating them would add nothing.

## 2a. Phase 01 coverage (design system)

**jsdom browser stand-ins** (`client/src/tests/browserMocks.js`, reset before every test): a controllable `IntersectionObserver` (`triggerIntersection`), `matchMedia` (`setMediaQuery`, used for reduced motion and the mobile breakpoint), and `HTMLMediaElement.play/pause` (`media.playResult = 'reject'` simulates autoplay refusal).

**Client (64):**

- **Button:** `type="button"` default, explicit submit, loading (focusable, `aria-busy`, announced, clicks ignored), disabled, link rendering, variant/size. **IconButton:** label as name, `aria-pressed`. **formatPrice:** Indian grouping, rejects non-integers.
- **Forms:** label/helper/error wiring (`aria-describedby`, `aria-invalid`, `role="alert"`), success status, disabled, password visibility toggle, search clear, checkbox, radio group with legend and disabled option.
- **Overlays:**
  - Modal: labelled `aria-modal`, Tab/Shift+Tab trap, Escape, focus restoration, background `inert`, scroll lock released, backdrop close.
  - Nested layers: Escape closes only the top one.
  - Dialog: `alertdialog`, Cancel focused, backdrop ignored.
  - Drawer placement; Accordion `aria-expanded` with inert panel; Tooltip on focus, `aria-describedby`, Escape.
- **Commerce:** card link and price, decorative secondary image, wishlist toggle, quick view, unavailable state, loading skeleton, sale price announced in words, quantity clamping and disabled limits, variant/size radio groups with unavailable options.
- **Motion:**
  - RevealText reveals once and keeps its accessible name; the observer disconnects after the first reveal and on unmount.
  - Under reduced motion content is final without observing.
  - RevealImage ratio; stagger indices; MotionProvider override mirrors `html[data-motion]`, and the system setting wins.
  - Parallax is off under reduced motion and on mobile, and cleans up.
- **Video:**
  - No sources → poster plus unavailable status. Muted, inline and looping. Only the desktop or the mobile source set is rendered.
  - Play/pause labels; pauses off-screen and preserves a manual pause.
  - Autoplay refusal; never autoplays under reduced motion; source error → poster; opt-in sound.
- **Feedback:** toasts in persistent polite/assertive live regions; alert roles; empty/error states; status text.
- **Route:** `/design-system` is enabled in development and renders 27 sections and its index.

**E2E, `design-system.spec.js`:**

- **Layout:** 27 sections with no horizontal overflow at **320, 390, 480, 768, 1024, 1280, 1440 and 1920px** (desktop project).
- **Indexing:** the route is not linked from the storefront, and the page is `noindex`.
- **Type:** price in Inter; heading in Marcellus 400 with `font-synthesis: none`; fonts loaded. The SIGMA typography specimen: computed family per element and `document.fonts.check()` for Marcellus 400 and Inter 400/500/600, including `₹`.
- **Overlays in a real browser:** focus trap over 8 Tabs, Escape, focus restored to the trigger, `#root` inert, scroll lock. Dialog focuses Cancel and confirms. Drawer.
- **Product card:** wishlist; secondary image on hover (desktop); quick view (desktop) or hidden (narrow cards).
- **Forms and feedback:** form validation; toast live region; text reveal on scroll.
- **Video:** the poster fallback has no `<video>`.
- **Reduced motion** (`reducedMotion: 'reduce'`): duration tokens are 0, reveals are final, parallax is off, and no video autoplays.
- **In-page override:** sets `html[data-motion]` and zeroes the tokens.

**Visual review captures** (`design-system.capture.spec.js`) run only with `CAPTURE=1` and write to `frontend/artifacts/design-system/`, which is git-ignored. Each run captures 50 images plus one WebM recording: mobile 390, tablet 768 and desktop 1440 section shots, the typography specimen, a full-page desktop overview, modal and drawer open, the form error and focus state, product hover and focus, and `motion-demos.webm` (full motion: reveals, stagger, parallax, replay, modal and drawer). Element captures make the sticky toolbar static so it cannot cover tall sections.

**Production exclusion (manual check, 2026-12-10):**

- `npm run build` → no `DesignSystemPage` chunk, and no "design-system" string in the built JS. The source map keeps the route table's source text only: the lazy import string, no page code.
- With `VITE_ENABLE_DESIGN_SYSTEM=true`, a separate `DesignSystemPage` chunk is emitted (≈112 kB JS, 47 kB CSS).

**E2E, `a11y.spec.js` (axe-core, ADR-030), 12 tests × 3 projects:** axe scans of the foundation pages, the design system with full and reduced motion, open modal/dialog/drawer/quick view, form errors and product cards; keyboard tests for visible focus at every Tab stop, the modal trap and restoration, and the wishlist and accordion keys.

## 2b. Phase 02 coverage (storefront header)

**Client unit/component (`routing.test.jsx`, `navigation.test.jsx`):**

- **Routing:**
  - The homepage is the storefront with a header and hero placeholder, with no foundation content.
  - 404 renders inside the storefront.
  - Every configured destination resolves to a route.
  - Preview pages are honest.
  - `/design-system` has no storefront chrome.
- **Header:** wordmark from config; utility names without counts; a labelled `nav` with disclosure buttons and no `menu` role; a static single announcement.
- **Mega menu:**
  - Click opens it with editorial content and lazy images, and only one is open at a time.
  - Escape restores focus.
  - ArrowDown moves focus to the first link.
  - Outside clicks and links close it.
  - Hover intent works for fine pointers only.
  - A click right after a hover-open keeps it open.
- **Sticky:** the compact state follows the sentinel.
- **Search:**
  - Focus moves into the input on open; suggestions, categories and the illustrative note are shown.
  - Filtering marks matches and announces the count.
  - Suggestions fill the query.
  - Empty state, and Clear.
  - Arrow-key navigation through results.
  - Escape restores focus.
  - Following a result navigates and closes the overlay.
  - The search logic folds case, accents and plurals, and requires every word to match.
- **Drawer:** content and account access; inert collapsed groups; links close it; it closes when the viewport grows to desktop.
- **Announcements:** rotation, pause control, no auto-rotation under reduced motion.

**E2E (`navigation.spec.js`):**

- **Width matrix (320–1920):**
  - no overflow;
  - wordmark centred to ±2px;
  - no overlapping controls;
  - every target ≥44px;
  - the correct desktop or mobile layout;
  - no clipped category labels.
- **Sticky:** constant header height, zero shift of page content, stuck offset (−28px desktop / 0 mobile), the announcement leaves and returns.
- **Mega menu:**
  - Hover intent, travel into the panel, sideways switching and leaving.
  - No layout shift on open.
  - No editorial images in the initial load; the panel's images load intact.
  - Keyboard Enter → Tab into the panel → Escape restores focus.
  - Outside clicks and focus leaving the navigation close it.
  - Links lead to preview pages.
- **Search:** focus, scroll lock, results, ArrowDown, Escape restoring focus and releasing the lock, empty state, navigation.
- **Drawer (mobile and tablet):** focus inside, fits the viewport, internal scrolling, Escape restores focus, closes when the viewport grows to desktop.
- **Reduced motion:** panels and drawer items are final immediately, and compaction still works.

**E2E (`a11y.spec.js` additions):** axe scans of:

- the homepage, and the homepage with the compact header;
- a preview page;
- the Rings and Collections mega menus;
- search in its idle, results and empty states;
- the drawer with a group expanded.

A keyboard pass checks that every storefront Tab stop has a visible ring and that nothing hidden is focusable.

**Captures** (`navigation.capture.spec.js`, `CAPTURE=1`, output in `artifacts/navigation/`):

- 25 screenshots: 1024/1280/1440/1920 desktop; mega menus; compact header; search states; 320/390/480/768 headers and drawers;
- 4 WebM recordings: mega menu, sticky header, search, mobile drawer.

## 2c. Phase 03 coverage (homepage hero)

**Mocked media vs real playback.**

- **Unit tests (jsdom):** mocked `play()`/`pause()` and IntersectionObserver.
- **Browser tests:** decode a real WebM, but it is a **synthetic test clip** (tests/fixtures/media), not campaign footage. Real campaign playback is NOT verified, because no footage exists.

**Client unit/component (`hero.test.jsx`, 19 tests):**

- **Configuration:**
  - campaign copy;
  - the CTA resolves to a real route;
  - media references only the existing posters, with no video;
  - the DEV test-media switch;
  - one source set per composition.
- **Content:**
  - a single H1 with authored lines, and the section is labelled by it;
  - client-side CTA navigation;
  - the poster-only state has no video and no control.
- **Playback:**
  - muted, inline, looping, hidden video;
  - the portrait source set;
  - play/pause labels;
  - a manual pause persists for the session (no autoplay on remount);
  - autoplay refusal leaves the poster with Play;
  - a source error falls back to the poster with no control;
  - pause and resume off-screen and on a hidden tab, honouring a manual pause;
  - reduced motion means no autoplay, but manual play works;
  - observer and listener cleanup on unmount.
- **Entrance:**
  - the introduction plays once per session, then the entrance alone;
  - completion comes only from the CTA's animation;
  - the fallback timer completes it;
  - reduced motion means final state at once.

`tests/animationEventPolyfill.js` defines `AnimationEvent` before react-dom loads. Without it, React listens for the webkit-prefixed name in jsdom.

**E2E (`hero.spec.js`, all projects unless noted):**

- **Layout and content:**
  - the hero starts exactly at the header's bottom edge and fills the remaining viewport;
  - a single H1 in genuine Marcellus 400;
  - no overflow;
  - the CTA reaches the preview page.
- **Introduction:** once per session; the header (search) works during it; no replay after internal navigation or reload.
- **Stability:** zero hero movement, and layout-shift total under 0.01 across the entrance.
- **Poster fallback:** the correct poster per composition, no video, no control.
- **Contrast:** copy contrast measured against the poster pixels.
- **Desktop only:** CTA arrow hover; mega menu above the hero.
- **Synthetic clip:**
  - autoplays muted;
  - exactly one source file requested;
  - a 44px control;
  - pause persists across a reload;
  - play resumes, with focus kept on the control;
  - off-screen pause and resume;
  - contrast against frames at 1.5s and 6s;
  - an undecodable source falls back to the poster.
- **Reduced motion:** final state, no introduction, no autoplay, manual play.

**Axe (`a11y.spec.js`):** the hero after its entrance, playing (synthetic), paused, and with failed media. Its CTA and control are included in the storefront Tab-stop focus-ring check.

**Captures** (`hero.capture.spec.js`, `CAPTURE=1`, output in `artifacts/hero/`):

- the 10 requested screenshots plus 6 extras (1280, 480, landscape phone, 1024 portrait, mobile playing, CTA hover);
- 5 recordings: introduction and entrance, play/pause (synthetic), CTA hover, desktop scroll, mobile.

**Skipped tests (57), all by design:**

- 30: capture specs without `CAPTURE=1` (design system 5, navigation 3, hero 2, × 3 projects).
- 4: the API checks outside desktop.
- 4: width matrices outside desktop.
- 12: desktop-only navigation tests in the mobile and tablet projects.
- 4: desktop-only hero tests (CTA hover, mega menu layering) in the mobile and tablet projects.
- 3: drawer tests in the desktop project.

**Previous total (Phase 02): 47 skipped,** as follows:

- 24 (Phase 02): capture specs without `CAPTURE=1` (design system 5 tests, navigation 3 tests, × 3 projects).
- 4: the API checks outside desktop.
- 4: width matrices outside desktop (design system and navigation), since they set their own viewports.
- 12: desktop-only navigation tests in the mobile and tablet projects (5 mega menu tests, 1 mega menu axe scan, × 2).
- 3: drawer tests in the desktop project (2 behaviour, 1 axe), where the drawer is not the navigation.

**Running e2e alongside your own dev servers:**

```bash
E2E_CLIENT_PORT=5273 E2E_ADMIN_PORT=5274 E2E_API_PORT=5201 npm run test:e2e
```

Playwright then starts and stops its own three servers on those ports. Your servers on 5173/5174/5001 are never touched.

## 2d. Opening experience coverage (enhancement)

**Unit (Vitest, `opening.test.jsx`, `opening-failure.test.jsx`):** slot configuration and
temporary flags; the timeline reproduces the reference start times, durations, staggers and
easings (reference preset); the cinematic preset's per-stage ranges (counter 3.9–4.5s, reveals 0.95–1.2s at 0.30–0.35s, ≈3–3.5s, zoom ≈4s, wordmark 0.9–1.1s at 0.12–0.15s, 0.4–0.6s hold, ≈10s to the exit, 0.9–1.2s exit); bar is transform/opacity only; covered photographs stop painting; decision (eligible / never replays / reduced motion); overlay covers,
holds the hero, focuses Skip, hides decorative motion; Skip, Escape and focus return; reduced
motion bypass; image error → temporary → tonal panel (never a broken image); fail-safe timer;
Strict Mode (one overlay, header transform reverted on unmount); overlay chunk failing to load
reveals the site.

**Browser (Playwright, `opening.spec.js`, all three projects):** first-load play through handover
(seven reveals, inert background, scroll lock, video held at 0 then playing, no hero veil);
Skip; Escape; axe (WCAG 2.2 AA + best practice) while it plays; no replay on refresh or internal
navigation; not shown when the session starts elsewhere; reduced motion; at 1920/1440/1280/1024/
768/390/320: counter inside the viewport, no horizontal overflow, CLS < 0.05.

Every other suite starts with the opening already seen (auto fixture `openingSeen`); opening suites
opt in with `test.use({ openingIntro: true })`.

**Review captures (`opening.capture.spec.js`, CAPTURE=1):** the reference folder is served from
disk with its CDN GSAP answered by the local package (no external request). Recordings are true
60fps (DevTools screencast frames resampled to 60fps, VP9 via Playwright's bundled ffmpeg), in the
installed Google Chrome (headless, temporary profile) for H.264. Key frames use a **paused** fake
clock (an installed clock keeps flowing in real time, so screenshots would advance the animation).
Output: `artifacts/opening/` (git-ignored).

**Motion performance (manual, recorded in PHASE_TRACKER):** main-thread pacing from in-page rAF
deltas and long tasks (headless Chrome, incl. 4× CPU throttle), and presented/dropped frames from
Chrome's frame-reporter trace in a **headed** Chrome (real GPU and display path; headless traces
report spurious drops at narrow widths). Repeat each run ≥3× on an otherwise idle machine.

## 3. Honesty rules

- Mocked database tests are labelled as such and are **not** MongoDB integration tests. Live behaviour is covered only by the opt-in live suite and the manual scenario above. CI does not run them (it has no database), so CI evidence is mocked-only.
- No tests written only to raise counts. Each test states a behaviour that matters.
- Report results as observed: pass, fail, blocked or not run.

## 4. Conventions

- Arrange / act / assert, with one behaviour per test. Query by role and name (RTL), not by class names.
- Inject dependencies instead of module mocking where possible (`createApp({ readinessCheck })`, `createDatabase({ mongooseInstance })`, `createShutdownHandler({ exit })`).
- `restoreMocks: true` in every Vitest config.
- Playwright tests use roles and test IDs, never CSS selectors tied to CSS Module hashes.

## 5. Future additions

| Phase | Addition                                                                                                                                                                      |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01    | Done: component tests for every primitive (above). Still open: automated axe checks in Playwright (not added: it would be a new dependency, so it waits for approval)         |
| 02–13 | Component tests per feature; visual regression snapshots for key sections (Playwright screenshots, reviewed)                                                                  |
| 14–17 | Live DB integration tests (transactions, unique indexes, inventory race tests with concurrent requests), contract tests for each endpoint, webhook signature and replay tests |
| 15    | Auth flows, RBAC and IDOR test matrix, CSRF tests                                                                                                                             |
| 20    | Lighthouse CI budgets (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 measured on staging), `npm audit` gate                                                                            |
| 21    | Cross-browser e2e (WebKit, Firefox), checkout happy path and failure paths on staging with Razorpay test mode                                                                 |

Coverage thresholds will be introduced once business code exists (target ≥ 80% lines for services and utilities). They are not meaningful for foundation code.
