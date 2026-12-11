# Phase 19A — Storefront Authentication Integration (handover)

Status: **READY_FOR_REVIEW** (2026-12-11) for the authorized Phase 19A scope only. Not approved;
Phase 19 as a whole is not complete. Client-owned document; shared phase trackers were not edited
(concurrent work).

Architecture: `AUTHENTICATION_INTEGRATION_ARCHITECTURE.md`. Contract:
`AUTHENTICATION_FRONTEND_CONTRACT.md`. Reconciliation: `FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md`.

## 1. Delivered

| Item               | Result                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| API client         | Client-local `services/http` (GET/POST/PATCH/DELETE, timeout, abort, normalised errors, GET-only retry).     |
| Auth API           | `services/account/authService.js`: the ten implemented endpoints only, explicit bodies.                      |
| AuthProvider       | One provider in `StorefrontLayout`; StrictMode-safe restore; stale-response guard; cross-tab; no storage.    |
| Password policy    | 15–128 code points for new passwords; 1–128 at sign-in; no trim or composition rules.                        |
| Registration       | Verification-required state, no auto sign-in, no delivery claim, resend.                                     |
| Email verification | `/account/verify-email` (new route): token stripped from the URL, memory only; invalid/expired/used; resend. |
| Sign in            | Generic errors incl. unverified hint, rate-limit/network copy, validated `returnTo`.                         |
| Sign out           | Server revocation; "You are still signed in" on failure; expiry → sign in with notice; cross-tab.            |
| Forgot / reset     | Neutral request result; reset token handling; unusable-link state.                                           |
| Protected routes   | `/account/*` guarded; loading state; unavailable state with retry; no fabricated orders.                     |
| Profile            | `PATCH /me` with `fullName` / optional `mobile` only; email read-only; one-column form.                      |
| Addresses          | Honest "not available yet" (no endpoints); nothing stored in the browser.                                    |
| Guest checkout     | Unchanged; never requires sign-in.                                                                           |
| Bag identifiers    | Opaque (`isValidIdentity` = backend `stableId` shape); catalogue membership check; regression tests.         |
| Guest merge        | Not performed (no endpoints); guest bag/wishlist preserved across sign-in/out; no merge claimed.             |
| Header             | Same control and destination; accessible name "Account, signed in" when signed in (desktop and drawer).      |
| Footer             | Copy only: tagline and copyright notice (see reconciliation §5).                                             |

Protected areas untouched: opening animation, hero video and configuration, homepage sections,
carousel, product cards, listing/PDP/wishlist/bag/checkout layouts, footer layout. Hero checksums
verified unchanged (desktop `a6ae6b3e…1997`, mobile `3b50860e…1184`).

## 2. Verification (fresh, 2026-12-11)

| Check                                                    | Result                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Prettier / ESLint (whole frontend)                       | Clean                                                                                                               |
| Unit — shared / client / admin                           | 14 / **281** / 25 passed, 0 failed (client was 245 before; +36 Phase 19A, all MOCKED)                               |
| Playwright full regression (isolated ports 29573–29575)  | **425 passed, 227 skipped, 11 failed** of 663 — see §3                                                              |
| Phase 12 + 19A specs after fix, `--repeat-each 3`        | 177 passed, 12 skipped, 0 failed                                                                                    |
| LIVE backend tests (`client/e2e-live`, desktop + mobile) | **18 passed, 0 failed** (17.6 s)                                                                                    |
| Client build                                             | OK. Main JS 515.55 kB / 157.22 kB gzip (baseline 506.52 / 153.96 → +9.03 / +3.26 kB); account chunk 21.17 / 6.84 kB |
| Hero checksums                                           | Unchanged                                                                                                           |

Responsive and accessibility: auth and profile screens checked at 320, 375, 390, 430, 480, 768,
1024, 1280, 1440 and 1920 px (no horizontal overflow); axe (WCAG 2 A/AA, 2.2 AA) clean on all
account routes, the sign-in error state and the verification-required state.

Timing (LIVE harness, local): full register → verify → sign in → profile save → sign out journey
≈ 1.4 s per viewport; session restore is a single `GET /auth/session` before account content.

## 3. Failures not caused by Phase 19A

- `tests/e2e/admin.spec.js` (3 tests × 3 projects = 9): the admin app is being reworked by
  another agent (its `AdminFoundationPage` was removed), so the Phase 00 admin assertions no longer
  match. Admin files and admin tests are outside Phase 19A ownership and were not touched.
- `phase19a.spec.js` sign-in failure axe check (mobile, tablet = 2): axe sampled the submit
  button while its label was fading back in after loading. The test now waits for animations;
  re-run 3× on all projects: 0 failures. Counted as failed in the single full run above.

A consolidated full regression after the other agents finish has **not** been obtained.

## 4. Shared-file edits (coordination notes)

- `tests/e2e/fixtures.js`: `mockApi` also answers `GET /api/v1/auth/session` with a signed-out
  guest **for the storefront origin only** (admin unaffected). Needed because UI suites run
  without a database.
- `client/src/tests/setup.js`: installs the MOCKED API (`mockApi.js`) per test.
- `components/checkout/FormFields.jsx`: optional `readOnly` field support (profile email).
- No backend, admin, lockfile, dependency or root-config changes.

## 5. Release blockers and follow-ups (owner / backend)

1. **Email provider (release blocker).** The running API has no delivery adapter, so no
   verification or reset email is sent; customers cannot verify or recover accounts. Link format:
   `/account/verify-email#token=…`, `/account/reset-password#token=…`.
2. Production must serve `/api` on the storefront origin (cookie and Origin check).
3. Backend endpoints for saved addresses, orders, server cart/wishlist and guest merge.
4. Verification resend is limited by the API to about one new link a minute; the UI says so.
5. Footer collection link "Everyday Gold" (navigation config) may read as a material claim —
   recorded only; the brief limited footer changes to the two copy strings.

## 6. Artifacts (gitignored, `frontend/artifacts/phase19a/`)

- `screenshots/`: 28 PNGs (14 states × desktop 1440 and mobile 390) from the LIVE harness with
  fictional `@example.test` accounts; password fields masked.
- `recordings/`: 6 videos — three flows (register → verify; sign in → profile → sign out;
  forgot/reset) on desktop and mobile.
- `live-results/`: LIVE test output directory.

Re-run: from `frontend/client`, `npx playwright test -c e2e-live/playwright.live.config.js`
(add `PHASE19A_CAPTURE=1` for the captures). Uses ports 29673, 29675–29677 and a temporary dbpath;
everything is stopped and removed at the end.
