# Admin Data & Auth Adapter Contract (Phase 18B & 18C Connected)

This document defines the strict separation between React UI components (`frontend/admin/src/features/**`) and data sources (`frontend/admin/src/services/adapters/**`).

---

## 1. Environment Safety & Fail-Closed Guardrails (`src/config/env.js`)

1. **Production Lock:** Whenever `import.meta.env.PROD` is true, `dataMode` locks unconditionally to `'api'` and `allowDevPreview` locks to `false`. Production code compiles out `mockCatalogueAdapter.js` and `mockSeed.js`.
2. **No Silent Mock Fallback:** `createApiCatalogueAdapter` never catches a network/5xx/401/404/409 failure and returns fixture records. UI surfaces explicit `<ErrorState />` or inline alert messages with retry controls.
3. **Fail-Closed Routing:** `ProtectedRoute` requires `status === 'authenticated'` AND a server-resolved `administrator.id`. Customer sessions (`{ customer }`), anonymous `{ customer: null }`, and `503`/`401`/`403` errors redirect strictly to `/login`.

---

## 2. Authentication Adapter (`src/services/adapters/authAdapter.js`)

Reconciled against `backend/docs/AUTHENTICATION_API_CONTRACT.md` and `backend/src/routes/v1/auth.routes.js`:

| Method                                 | Production (`api` mode) Endpoint   | Notes                                                                                                                                               |
| -------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getSession({ signal })`               | `GET /api/v1/auth/session`         | Inspects `data.administrator`; rejects `{ customer }` as `forbidden`.                                                                               |
| `signIn({ email, password, mfaCode })` | `POST /api/v1/auth/login`          | Uses HttpOnly cookie (`credentials: 'same-origin'`) on exact `adminOrigin`; `LoginPage` labels 6-digit admin TOTP as required per `authService.js`. |
| `logout()`                             | `POST /api/v1/auth/logout`         | Clears session cookie, revokes `AuthSession`, and fails closed locally even on transport errors.                                                    |
| `requestPasswordReset({ email })`      | `POST /api/v1/auth/password-reset` | Accepts `202 { accepted: true }` with non-enumerating confirmation copy.                                                                            |

---

## 3. Catalogue & Inventory Adapter (`src/services/adapters/catalogueAdapter.js`)

| Adapter Method                                                      | DEV Preview Mode               | Production API Mode (Phase 16 Connected)                                                                                                                                                    |
| ------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDashboardSummary({ signal })`                                   | Local fixture rollup           | Parallel `/admin/products` (status counts via `pageSize=1`), `/admin/categories`, `/admin/collections`, `/admin/inventory` exact `meta.totalItems`                                          |
| `listProducts(params, { signal })`                                  | Local filter, sort, pagination | `GET /admin/products` (default/status) or `GET /search` & `GET /products` (`q`, category/subcategory/collection slugs, `price-asc` / `price-desc` / `newest` / `bestselling` / `relevance`) |
| `getProduct(idOrSlug, { signal })`                                  | Seed lookup + variants         | `GET /admin/products/:id` + `GET /admin/products/:id/variants` + inventory lookup                                                                                                           |
| `verifyPublicProduct(slug, { signal })`                             | Checks local active slug       | `GET /products/:slug` (`null` on `404` for draft/archived)                                                                                                                                  |
| `saveProduct(input, opts)`                                          | In-memory mutation             | `POST /admin/products` + `PATCH /admin/products/:id` (`z.strictObject` sanitized slugs & composition specs)                                                                                 |
| `archiveProduct(id)`                                                | In-memory soft archive         | `PATCH /admin/products/:id` `{ status: 'archived' }`                                                                                                                                        |
| `listVariants(productId, q, opts)` / `saveVariant(input, opts)`     | In-memory uniqueness           | `GET/POST /admin/products/:id/variants` + `PATCH .../variants/:variantId`                                                                                                                   |
| `listInventory(params, opts)` / `getInventoryItem(variantId, opts)` | Local inventory join           | `GET /admin/inventory` + `GET /admin/inventory/:variantId`                                                                                                                                  |
| `adjustInventory(input)`                                            | Local delta + key check        | `POST /admin/inventory/:variantId/adjustments` (`{ delta, reason }` + `Idempotency-Key` header)                                                                                             |
| `listCategories` / `saveCategory` / `archiveCategory`               | Flat array w/ `parentId`       | Slug-keyed `/admin/categories` & `/admin/categories/:slug/subcategories`                                                                                                                    |
| `listCollections` / `saveCollection` / `archiveCollection`          | In-memory collection CRUD      | Slug-keyed `/admin/collections` & `/admin/collections/:slug`                                                                                                                                |
| `listMedia` / `setPrimaryMedia`                                     | Static seed manifest           | Derived live from embedded `images[]` on `/admin/products`, `/admin/categories`, `/admin/collections` + `PATCH /admin/products/:id` primary promotion                                       |

---

## 4. Transactional Order Monitoring Adapter (`src/services/adapters/ordersAdapter.js`)

| Adapter Method                        | DEV Preview Mode                 | Production API Mode (Phase 17 Connected)                                                                                                                                                                                                      |
| ------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getOrderSummaryCounts({ signal })`   | Returns `{ available: false }`   | Four parallel `GET /admin/orders?page=1&pageSize=1` queries (all, `orderState=awaiting_payment`, `orderState=confirmed&fulfilmentState=unfulfilled`, `reconciliationRequired=true`); degrades cleanly to `{ available: false }` on HTTP `503` |
| `listOrders(params, { signal })`      | Throws `503 SERVICE_UNAVAILABLE` | `GET /admin/orders` with strict UUID validation (`id`), lifecycle enums (`orderState`, `paymentState`, `fulfilmentState`, `reservationState`), `reconciliationRequired`, and exact `page`/`pageSize` pagination                               |
| `getOrderDetail(orderId, { signal })` | Throws `503 SERVICE_UNAVAILABLE` | `GET /admin/orders/:id` followed by `sanitizeOrderDetailForMonitoring` to strip `contact` and street-level `deliveryAddress` lines (retaining `deliveryRegion: { city, state, country }`)                                                     |

No commercial or sandbox mutation methods (`reservations/expire`, `reconcile`, `fulfilment`, `cancellation`, `refund-request`) are implemented or exposed on `ordersAdapter`.
