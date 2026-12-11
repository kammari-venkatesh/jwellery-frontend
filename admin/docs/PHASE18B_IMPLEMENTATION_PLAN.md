# Phase 18B Implementation Plan — Live Admin Catalogue & Inventory Integration

**Status:** Active Implementation (`IN_PROGRESS`)  
**Scope Ownership:** Exclusive writes within `frontend/admin/` (zero edits to `backend/`, `frontend/client/`, `frontend/shared/`, root `package.json`, or shared Playwright specs).

---

## 1. Pre-Implementation Audit & Reconciled Findings

1. **Backend Phase 16 Endpoints Verified Shipped (`backend/src/routes/v1/adminCatalogue.routes.js` & `catalogue.routes.js`):**
   - All 19 operations from `PHASE18B_INTEGRATION_READINESS.md` are implemented under `/api/v1` (public catalogue) and `/api/v1/admin` (authenticated administrator routes with `Cache-Control: no-store`, `requireAuthentication`, `requireRole('admin')`, exact `adminOrigin` check, `requireTrustedOrigin` CSRF check on writes, and replica-set `catalogueWrites` guard).
2. **Critical Schema & Validation Reconciliations (Observed in `backend/src/validation/catalogue.js`, `products.js`, `taxonomy.js`, `inventory.js`, `writeRules.js`):**
   - **Taxonomy Keys (`slug`):** Categories, subcategories, and collections do not expose `id` in API responses (`{ slug, name, description, images, sortOrder, status }`). Adapters normalize `slug` as `id` (`parentSlug` for subcategories) cleanly so React UI works across both API mode and DEV preview mode.
   - **Strict Creation Payloads (`.strict()` Zod):**
     - `POST /admin/categories`, `POST /admin/categories/:slug/subcategories`, and `POST /admin/collections` only accept `{ slug, name, description?, images?, sortOrder? }` — they reject `status`. New records start as `draft`; if an admin selects `active` during creation, the adapter chains `PATCH` `{ status: 'active' }` cleanly.
     - `PATCH` taxonomy and `PATCH /admin/products/:id` accept `status: 'active' | 'archived'` ONLY (never `'draft'`). Published slugs are locked by `applyLifecycle`, and archived records are read-only.
     - `POST /admin/products` takes taxonomy **slugs** (`category`, `subcategory`, `collections`), `specificationsVerified`, `newArrival`, `bestsellerRank`, optional `occasions`, `gifting`, `featured`, and omits `status`. Publication (`{ status: 'active' }`) occurs via `PATCH /admin/products/:id`.
     - `POST /admin/products/:id/variants` takes `{ id?, sku?, options?, pricePaise, currency?, images? }` and forbids `status` and `saleEnabled`. If the operator configures a new variant as `active` or `saleEnabled: true`, the adapter creates the draft variant via `POST` and chains `PATCH .../variants/:variantId`.
     - Product `getAdminProduct` returns `{ id, ... }`; `apiCatalogueAdapter` normalizes `publicId = product.id` cleanly alongside `id`.
   - **Specifications Verification Reset (`checkVerifiedSpecifications`):** Editing `baseMaterial`, `plating`, or `decorativeStones` on an existing verified product resets `specificationsVerified` to `false` unless explicitly attested in the same patch with at least one verified composition/stone value present.
   - **Media Validation (`approvedImage`):** Approved `https:` URLs must have no username/password, **no query string (`?`) or hash (`#`)**, and match server `CATALOGUE_MEDIA_ORIGINS`.
   - **Admin Listing vs Public Search Scope (`adminPageInput` .strict()):**
     - `GET /admin/products` strictly accepts `{ page, pageSize, status? }`; passing `q` or taxonomy filters returns `400 VALIDATION_ERROR`.
     - When an admin enters search/taxonomy/price-sort criteria without restricting to `draft`/`archived`, `apiCatalogueAdapter.listProducts` routes to `GET /products` or `GET /search` (using `price-asc` / `price-desc`) and explicitly discloses to the operator that search filters apply across published active items.
   - **Aggregate Dashboard Counts Without N+1 Queries:**
     - `getDashboardSummary()` issues parallel bounded `pageSize=1` queries (`GET /admin/products`, `GET /admin/products?status=active`, `GET /admin/products?status=draft`, `GET /admin/products?status=archived`, `GET /admin/inventory`, `GET /admin/categories`, `GET /admin/collections`) reading exact server `meta.totalItems` counts without inventing orders, revenue, customer counts, or per-page fabrication.
   - **Authoritative Inventory Ledger & Retry-Safe Idempotency (`inventory.js`):**
     - `GET /admin/inventory` returns `{ variantId, productId, initialized, availableStock, reservedStock, totalStock, stockStatus, updatedAt, lastAdjustment }`.
     - `POST /admin/inventory/:variantId/adjustments` takes `{ delta: int !== 0, reason }` plus required header `Idempotency-Key` (`/^[A-Za-z0-9._:-]{8,128}$/`).
     - Inventory adjustment UI converts between signed `delta` (`+N`/`-N` or target available stock) and current `availableStock`, rejects `delta === 0` before calling the network, holds ONE `Idempotency-Key` per modal attempt so transient error retries reuse the exact same key (rotating only when `delta`/`reason` change or upon success), and surfaces `409 STOCK_CONFLICT` cleanly without negative balances.
   - **Administrator Sign-In Copy (`LoginPage.jsx`):**
     - Removes misleading `optional for customer accounts` phrasing on `#admin-mfa`, clearly labeling the 6-digit authenticator factor as required for administrator sign-in per `authService.js`.

---

## 2. Implementation Sequence

1. **API & Adapter Layer (`apiClient.js`, `apiCatalogueAdapter.js`, `mockCatalogueAdapter.js`, `formatters.js`):**
   - Add `.post()`/`.patch()` helpers on `apiClient.js`, support `AbortSignal` propagation across `useAsyncResource` and adapters, implement all 19 Phase 16 operations cleanly in `apiCatalogueAdapter.js`, keep `mockCatalogueAdapter.js` aligned with idempotent `{ delta, reason }` adjustment signatures and slug normalization, and keep zero mock references reachable from production bundles.
2. **Workspace UI Integration:**
   - Update `LoginPage.jsx`, `OverviewPage.jsx`, `ProductsPage.jsx`, `ProductEditorPage.jsx`, `VariantsPage.jsx`, `CategoriesPage.jsx`, `CollectionsPage.jsx`, `InventoryPage.jsx`, and `MediaLibraryPage.jsx` to consume real Phase 16 DTOs (`taxonomy` slugs, `specificationsVerified`, `idempotencyKey`, variant activation, archive guards, inline `VALIDATION_ERROR` field details, and read-only enforcement on `archived` records).
3. **Unit & Contract Tests (`frontend/admin/src/tests/`):**
   - Cover INR paise conversion, idempotent stock adjustment key retention & payload-conflict handling, `apiCatalogueAdapter` exact Phase 16 endpoint calls (`status`, `search`, `variants`, `subcategories`, `adjustments`), `409 CATALOGUE_CONFLICT` / `STOCK_CONFLICT`, and fail-closed checks.
4. **Isolated Replica-Set Live Verification & Playwright Audit (`frontend/admin/e2e/verifyPhase18B.mjs`):**
   - Launch isolated disposable MongoDB 8.2.6 replica set (`--replSet ayra-p18b-rs`), initialize indexes + `catalogue_write_control`, out-of-band provision admin (TOTP) + customer, run Express backend + production admin preview on isolated ports, verify all 26 workflow steps end-to-end against real MongoDB persistence and `GET /api/v1/products` storefront verification, test 8 viewports (`320..1920`), verify zero `@axe-core/playwright` violations, capture screenshots & workflow `.webm` recordings in `frontend/admin/artifacts/phase18b/`, and tear down cleanly.
5. **Final Bundle, Lint, Isolation & Documentation Handover.**
