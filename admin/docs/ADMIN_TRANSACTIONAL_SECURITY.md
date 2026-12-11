# Admin Transactional Security & Privacy Controls (Phase 18C)

This document records security, origin isolation, fail-closed, and customer PII protection controls implemented for Phase 18C order monitoring in `frontend/admin/`.

---

## 1. Authentication, Session & Origin Enforcement

1. **HttpOnly Same-Origin Cookies:** All calls from `ordersAdapter.js` route through `apiClient.js` (`credentials: 'same-origin'`), inheriting cookie-based `admin` role verification and 4-hour server-side `AuthSession` enforcement. Zero tokens are stored in `localStorage` or `sessionStorage`.
2. **Exact Admin Origin (`adminOrigin`):** Phase 17 `/api/v1/admin/orders*` handlers enforce `adminOrigin` middleware in `backend/src/routes/v1/commerce.routes.js`. Browser requests from storefront/untrusted origins are rejected by the backend (`403 CSRF_REJECTED`), and unauthenticated requests return `401`, redirecting `ProtectedRoute` to `/login`.
3. **Cache Isolation:** Backend responses carry `Cache-Control: no-store` (`noStore`); admin SPA avoids persisting fetched order snapshots across sessions or reloads.

---

## 2. Production Fail-Closed Guarantees

1. **Unconditional Production Mode Lock:** `DataAdapterProvider` passes `isProduction: import.meta.env.PROD` into `createOrdersAdapter`, which overrides `mode` to `'api'`.
2. **Zero Synthetic Transactional Data:** Unlike Phase 18A/18B catalogue `DEV` preview fixtures, no mock order fixtures or synthetic order generators exist anywhere in `frontend/admin/src/`. Even in local `DEV` preview, order queries return an unavailable `503` error.
3. **Strict Non-Bypass of HTTP `503`:** Unprepared commerce storage (`commerceWrites === false`) renders explicit `Transactional Commerce Storage Unavailable (HTTP 503)` notices and preserves empty vs unavailable distinction without masking failures.

---

## 3. Customer PII Redaction Boundary

1. **Backend List Omit:** `GET /api/v1/admin/orders` summaries exclude `contact` and `deliveryAddress`.
2. **Detail Redaction (`sanitizeOrderDetailForMonitoring`):** Before storing `GET /api/v1/admin/orders/:id` responses into React state, `ordersAdapter.js` executes `sanitizeOrderDetailForMonitoring(order)` which destructures away `contact` (full name, email, mobile) and full `deliveryAddress` street lines / postal code, projecting only non-identifying delivery jurisdiction:
   - `deliveryRegion: { city, state, country }`
3. **UI Search Restriction:** `OrdersPage` and `ReconciliationPage` accept only exact 36-character UUID order identifiers (`isValidOrderUuid`). Free-text customer name, email, phone, and address searches are blocked client-side and rejected server-side.

---

## 4. Production Sandbox & Mutation Exclusion

To prevent accidental execution or exposure of sandbox workflows in production UI:

- `frontend/admin/src/` contains zero UI buttons, forms, toggle switches, or HTTP client calls targeting:
  - `/api/v1/admin/orders/reservations/expire`
  - `/api/v1/admin/orders/:id/reconcile`
  - `/api/v1/admin/orders/:id/fulfilment`
  - `/api/v1/admin/orders/:id/cancellation`
  - `/api/v1/admin/orders/:id/refund-request`
- Automated post-build audit verifies `grep -rn -E --exclude='*.map'` against `frontend/admin/dist/assets/` finds zero occurrences of sandbox endpoints, mock fixture strings, or commercial override labels (such as `Mark as paid`).
- Commercial mutations may only run inside isolated `NODE_ENV=test` / disposable test database verification harnesses (`frontend/admin/e2e/verifyPhase18C.mjs`), never in the production admin build.
