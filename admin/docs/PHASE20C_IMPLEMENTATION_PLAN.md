# AYRA — Phase 20C Admin Hardening Implementation Plan

**Scope Boundary:** Exclusive write ownership inside `frontend/admin/`, admin tests, admin documentation, and `frontend/admin/artifacts/phase20c/` (plus Assignment A stabilized `frontend/tests/e2e/admin.spec.js` completed first). Zero modifications to `backend/`, `frontend/client/`, `frontend/shared/`, root configuration, or lockfiles. Zero git commits/pushes.

---

## 1. Accepted Entry Baseline

- **Unit & Integration Tests:** 8 test files, 40/40 passing, 0 failed, 0 skipped (`npm --prefix frontend/admin test`).
- **Live Verification Harnesses:** Phase 18A real auth, Phase 18B live catalogue + inventory, and Phase 18C live transactional order monitoring passing on disposable MongoDB 8.2.6 replica sets.
- **Production Bundle Entry (`index-DmS1o7Ht.js`):** `373,088` raw bytes / `115,844` zlib-gzip bytes.
- **Assignment A Shared Admin Regression (`tests/e2e/admin.spec.js`):** Updated to replace obsolete Phase 00 expectations with AYRA `/login` fail-closed redirects, mandatory 6-digit TOTP field checks, `Marcellus` + `Inter` font loading after `document.fonts.ready`, storage/URL tamper guards, `@axe-core/playwright`, and responsive shell navigation across `390`, `768`, and `1440px` (`36/36` passed on `--repeat-each=3`; `admin.spec.js` passed `12/12` in consolidated regression).

---

## 2. Phase 20C Security, Performance & Accessibility Hardening Plan

### A. Security & Build Hygiene

1. **Production Source-Map Exclusion (`vite.config.js`):** Disable production `.js.map` emission (`sourcemap: mode !== 'production'`) so compiled static `dist/assets/` does not expose unminified source trees, internal comments, or route logic publicly.
2. **Return-Path Backslash Guard & Mandatory TOTP Semantics (`LoginPage.jsx`):**
   - Reject backslash-prefixed paths (`/\\`) in `sanitizeReturnPath` alongside `//` and `/login`.
   - Mark `#admin-mfa` (`required`, `aria-required="true"`) on the login form while keeping `noValidate` so unified inline validation and backend rejection feedback stay accessible.
3. **Renderable Media URL Guard (`formatters.js`, `MediaLibraryPage.jsx`):**
   - Add `isSafeRenderableImageUrl` permitting only `https:` or safe relative `/` image paths before rendering `<img src>` thumbnails cleanly.

### B. Performance & Cancellation Hardening

1. **Eliminate Unused N+1 Category Fan-Out on Inventory (`InventoryPage.jsx`):**
   - Stop invoking `adapter.listCategories()` (which fans out `1 + R` subcategory requests) when `!adapter.isPreview`, because the category dropdown only renders in `DEV` preview mode; eliminates redundant HTTP requests on Inventory mount and every search/availability filter interaction.
2. **Unmount AbortSignal Propagation (`ProductsPage.jsx`, `ProductEditorPage.jsx`, `apiCatalogueAdapter.js`):**
   - Pass `{ signal }` via `AbortController` into taxonomy/product loads in `ProductsPage` and `ProductEditorPage`.
   - Fix `ProductEditorPage` `<ErrorState onRetry>` to trigger an actual reload (`retryNonce`) rather than navigating back to `/catalog/products`.
   - Propagate `AbortError` inside `apiCatalogueAdapter.getProduct()` single-variant inventory lookups instead of swallowing cancellation rejections.

### C. Modal Focus Trapping, Responsive Forms & Scrollable Tables

1. **WCAG Dialog Focus Trap & Mobile Drawer Focus (`Modal.jsx`, `AdminLayout.jsx`):**
   - Implement keyboard `Tab` / `Shift+Tab` focus wrapping inside `Modal` (`dialogRef.current`).
   - Move focus into the mobile navigation drawer when opened (`Close navigation menu` button) and restore focus cleanly to `Open navigation menu` on `Escape` or dismissal.
2. **Responsive Decorative-Stone Grid (`ProductEditorPage.jsx`, `adminUi.module.css`):**
   - Replace hardcoded 5-column inline grid on decorative stone inputs with responsive `.stoneRow` CSS rules collapsing cleanly at mobile viewports (`<= 639px`).
3. **Keyboard-Accessible Overflow Regions Across All Tables:**
   - Apply consistent `tabIndex={0} role="region" aria-label="..."` on scrollable `.tableWrap` containers in `OverviewPage`, `ProductsPage`, `VariantsPage`, `ProductEditorPage`, `InventoryPage`, `CategoriesPage`, `CollectionsPage`, `OrdersPage`, `ReconciliationPage`, and `SettingsPage`.

---

## 3. Verification Matrix

- Capture reproducible before-and-after metrics across all 10 admin routes (`auditPhase20C.mjs --phase=before` -> edits -> `vite build` -> `--phase=after`), verifying bundle deltas, API request counts, layout shift (`CLS`), JS heap stability, Axe accessibility, and 8-width responsiveness (`320`–`1920`).
- Re-run all Phase 18A, 18B, and 18C live harnesses (`verifyPhase18A.mjs`, `verifyRealAdminAuth.mjs`, `verifyPhase18B.mjs`, `verifyPhase18C.mjs`) plus ESLint, Prettier, Vitest (`npm --prefix frontend/admin test`), and repeated shared `tests/e2e/admin.spec.js`.
