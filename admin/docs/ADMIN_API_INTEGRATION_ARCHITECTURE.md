# Admin API Integration Architecture (Phase 18B)

**Status:** Connected (`READY_FOR_REVIEW`)  
**API Base Boundary:** `/api/v1` (same-origin Vite dev proxy in development; reverse-proxy same-origin in production)  
**Production Entry Bundle:** `368.37 KB` (`115.69 KB` gzip) — zero mock fixture imports or mock fallback paths.

---

## 1. Layer Separation & Request Flow

1. **Transport (`frontend/admin/src/services/apiClient.js`):**
   - Wraps `@jewellery/shared/api` `createApiClient({ baseUrl: env.apiBaseUrl })` with `.get()`, `.post()`, and `.patch()`.
   - Sends `credentials: 'same-origin'` on every request so `__Host-ayra_session` (production) or `ayra_session` (non-production loopback) and exact `Origin` checks apply automatically.
   - Emits `onApiUnauthorized()` whenever a protected endpoint (excluding `/auth/login`) returns HTTP `401 UNAUTHENTICATED`, prompting `AuthContext` to fail-closed back to `/login`.
2. **Race Cancellation (`frontend/admin/src/hooks/useAsyncResource.js`):**
   - Instantiates an `AbortController` per effect cycle and aborts stale fetches on unmount or parameter changes (search typing, pagination, filter changes), ignoring `AbortError` cleanly so superseded requests never trigger spurious error states.
3. **Repository Adapter (`frontend/admin/src/services/adapters/apiCatalogueAdapter.js`):**
   - Completely isolated from `mockCatalogueAdapter.js` (loaded strictly dynamically under `import.meta.env.DEV && env.allowDevPreview` inside `DataAdapterContext.jsx`).
   - Normalizes Phase 16 backend DTOs (`slug`-keyed taxonomy, product `id` <-> `publicId`, `specificationsVerified`, variant `optionKey`, `Inventory.initialized` stock state) cleanly before reaching React feature components.
   - Strips unknown UI properties before every write (`z.strictObject` compliance on `productCreate`, `productPatch`, `variantCreate`, `variantPatch`, `taxonomyCreate`, `taxonomyPatch`, and `stockAdjustment`).
   - Never falls back to fixture records on `401`, `403`, `404`, `409`, `500`, `503`, or network failures.

---

## 2. Endpoint Architecture Summary

| Domain                                  | Endpoints Used (`apiCatalogueAdapter.js`)                                                                                                                                                                        | Key Guarantees                                                                                                                                                                                            |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard Overview**                  | `GET /admin/products` (`pageSize=8` + parallel `pageSize=1` per status `active\|draft\|archived`), `GET /admin/categories`, `GET /admin/collections`, `GET /admin/inventory`                                     | Exact server `meta.totalItems` counts without N+1 scans or fabricated orders/revenue.                                                                                                                     |
| **Admin Product Directory & Discovery** | `GET /admin/products`, `GET /admin/products/:id`, `GET /products`, `GET /search`, `GET /products/:slug`                                                                                                          | Routes default/status browsing to `/admin/products`; routes text search, taxonomy filters, and price sorting to `/search` or `/products` with explicit scope labeling (`Storefront active search index`). |
| **Product Mutations**                   | `POST /admin/products`, `PATCH /admin/products/:id`                                                                                                                                                              | Creates `draft` without sending disallowed `status`; locks published `slug`; respects read-only `archived`; maps `400 VALIDATION_ERROR.details` (`body.*`) inline.                                        |
| **Variant Management**                  | `GET/POST /admin/products/:id/variants`, `PATCH /admin/products/:id/variants/:variantId`                                                                                                                         | Chains `PATCH` after `POST` when creating an active/sale-enabled variant (`variantCreate` omits `status`/`saleEnabled`); removes `null` keys inside `options`.                                            |
| **Taxonomy (Categories & Collections)** | `GET/POST /admin/categories`, `PATCH /admin/categories/:slug`, `GET/POST /admin/categories/:slug/subcategories`, `PATCH .../subcategories/:sub`, `GET/POST /admin/collections`, `PATCH /admin/collections/:slug` | Keyed exclusively by `slug`; 2-level hierarchy enforced; `409 CATALOGUE_CONFLICT` preserved when archiving referenced taxonomy.                                                                           |
| **Inventory & Adjustments**             | `GET /admin/inventory`, `GET /admin/inventory/:variantId`, `POST /admin/inventory/:variantId/adjustments`                                                                                                        | Distinguishes uninitialized (`initialized: false`) vs zero-stock vs in-stock; requires nonzero integer `delta`, 1–300 char `reason`, and retry-preserving `Idempotency-Key` header.                       |
| **Media Reference Index**               | Derived from `GET /admin/products`, `/admin/categories`, `/admin/collections` + `PATCH /admin/products/:id` (`setPrimaryMedia`)                                                                                  | Enforces `https:`, credential-free, query-free, hash-free URLs matching `CATALOGUE_MEDIA_ORIGINS`; notes binary cloud uploads remain external/future.                                                     |

---

## 3. Reconciled Schema Nuances Discovered Against Live MongoDB 8.2.6

1. **`Product.bestsellerRank` (`catalogueFields.js` `nonNegativeInteger`):** Backend Zod `productCreate` accepts `bestsellerRank: nullable().optional()`, whereas Mongoose schema validator `Number.isSafeInteger` rejects `null` if passed directly into `row.set()`. `sanitizeProductBody` omits `bestsellerRank` unless a positive safe integer is supplied, preventing HTTP 500 `ValidationError` on draft creation. (Documented cleanly in `PHASE18B_HANDOVER.md` for Codex awareness.)
2. **`Product` & `Taxonomy` Strict Status Transitions (`writeRules.js`):** `PATCH` accepts `'active' | 'archived'` ONLY (never `'draft'`). Active slugs and archived records are immutable; admin UI reflects both constraints directly.
3. **`GET /api/v1/products/:slug` Public DTO (`discovery.js`):** Public product verification reads `priceFromPaise` / `variants[0].pricePaise`, whereas `GET /search` omits `status` on active items (normalized to `status: 'active'` cleanly in `listProducts`).
