# Phase 18C Implementation Plan — Live Transactional Administration & Order Monitoring

**Status:** Active Implementation (`IN_PROGRESS`)  
**Phase 18B Production Entry Bundle Baseline:** `index-CDQVEVd7.js` (`368,497` bytes / `359.86 KiB`, gzip `114,485` bytes / `111.80 KiB`).  
**Exclusive Write Scope:** Strictly inside `frontend/admin/`. Zero edits to `backend/`, `frontend/client/`, `frontend/shared/`, root configuration, or shared Playwright files.

---

## 1. Phase 17 Contract Audit Findings (`commerce.routes.js`, `validation/commerce.js`, `services/commerce/orders.js`)

1. **Authorized Administrator Reads (No PII on List):**
   - `GET /api/v1/admin/orders` (`adminOrderPaging.strict()`): Supports `page` (`1..50`), `pageSize` (`1..48`), exact `id` (`z.uuid()`), `orderState` (`awaiting_payment | confirmed | cancelled | expired`), `paymentState` (`pending | failed | paid | reconciliation_required`), `fulfilmentState` (`unfulfilled | processing | shipped | delivered`), `reservationState` (`held | released | committed`), and `reconciliationRequired` (`'true' | 'false'`). Returns list summaries omitting contact/delivery PII plus exact `meta`.
   - `GET /api/v1/admin/orders/:id` (`params: { id: uuid }`): Returns `data.order` including immutable `lines[]` snapshots (`unitPricePaise`, `lineSubtotalPaise`, `options`, `sku`, `image`), `totals` in integer INR paise, `reservation { id, state, expiresAt, changedAt }`, `paymentProvider`, `paymentReference`, `reconciliationRequired`, `reconciliationReason`, `shipment`, `refundState`, `sandbox`, and `audit[]`.
   - **Customer Privacy Constraint:** `Admin` order monitoring views (`OrdersPage`, `ReconciliationPage`, `OrderDetailPage`) intentionally omit rendering raw customer `contact` (`fullName`, `email`, `mobile`) and `deliveryAddress` street/PIN fields so PII is never exposed in screenshots, recordings, logs, or unapproved workflows.
2. **Unprepared Storage Semantics (`HTTP 503 SERVICE_UNAVAILABLE`):**
   - Both `/admin/orders` and `/admin/orders/:id` fail closed with HTTP `503` when `commerceWrites` is false (missing commerce indexes or non-replica-set MongoDB). The admin UI must explicitly distinguish `503` unavailable storage from a `200` empty order queue.
3. **Sandbox-Only & Blocked Commercial Boundaries (`503` on Production/Unapproved Storage):**
   - `POST /admin/orders/reservations/expire`, `/reconcile`, `/fulfilment`, `/cancellation`, `/refund-request` remain sandbox-only transitions without production UI controls, runtime flags, or query-parameter toggles. Generic status PATCH, manual payment capture, commercial cancellations, shipments, and real refunds remain excluded.

---

## 2. Implementation Sequence

1. **Orders Repository Adapter (`src/services/adapters/ordersAdapter.js`):** Implement read-only `listOrders`, `getOrderDetail`, and parallel `getOrderSummaryCounts` using existing `apiClient` (`GET` only, `AbortSignal`, UUID client validation, explicit `503`/`404`/`401`/`403`/`429` error propagation, zero synthetic fallback).
2. **Live Workspaces & Routing (`OrdersPage.jsx`, `OrderDetailPage.jsx`, `ReconciliationPage.jsx`, `OverviewPage.jsx`, `AdminLayout.jsx`, `routes.jsx`):**
   - Replace `OrdersPages.jsx` provisional shell with lazy-loaded live `OrdersPage`, `ReconciliationPage`, and `OrderDetailPage`.
   - Surface accurate order monitoring counts on `OverviewPage` safely when commerce storage is prepared (`Unavailable` cleanly on `503`).
3. **Unit & Component Tests (`src/tests/`):** Test adapter query sanitization, `503` vs `404` vs `200` empty handling, PII exclusion, snapshot & monetary formatting (null vs `0`), reservation & audit display, and reconciliation filtering.
4. **Isolated Replica-Set E2E Verification (`e2e/verifyPhase18C.mjs`):** Verify all 26 required live scenarios against disposable MongoDB 8.2.6 replica set (`ayra-p18c-rs`) + real Express backend + sandbox order seeding workflow + Phase 18B catalogue regression + 8 viewports + Axe + `.webm` & screenshots.
5. **Bundle Audit & Handover Docs:** Measure bundle delta vs baseline, run ESLint/Prettier checks, and publish all required Phase 18C documentation.
