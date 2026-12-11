# Admin Order Integration Architecture (Phase 18C)

This document details the read-only integration between the AYRA Admin Console (`frontend/admin/`) and the Phase 17 backend transactional monitoring APIs (`backend/src/routes/v1/commerce.routes.js`).

---

## 1. Supported Administrator Endpoints

Phase 18C connects **strictly** to authorized Phase 17 read-only administrator endpoints:

| Endpoint                       | Adapter Method                                                         | Backend Enforcement                                                                                                 | UI Consumers                                       |
| ------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `GET /api/v1/admin/orders`     | `listOrders(params, { signal })` & `getOrderSummaryCounts({ signal })` | `noStore`, `authenticate`, `requireRole('admin')`, `adminOrigin`, `ready` (`commerceWrites`)                        | `OrdersPage`, `ReconciliationPage`, `OverviewPage` |
| `GET /api/v1/admin/orders/:id` | `getOrderDetail(orderId, { signal })`                                  | `noStore`, `authenticate`, `requireRole('admin')`, `adminOrigin`, `ready` (`commerceWrites`), UUID path param check | `OrderDetailPage`                                  |

### Query Parameter Contract (`GET /api/v1/admin/orders`)

Backend Zod validation (`adminOrderPaging.strict()` in `backend/src/validation/commerce.js`) rejects unsupported parameters with HTTP `400 VALIDATION_ERROR`:

- `id`: Exact public order UUID (`UUID_RE` validated client-side in `isValidOrderUuid` before request dispatch; free-text and PII queries are never sent).
- `orderState`: `awaiting_payment`, `confirmed`, `cancelled`, `expired`.
- `paymentState`: `pending`, `failed`, `paid`, `reconciliation_required`.
- `fulfilmentState`: `unfulfilled`, `processing`, `shipped`, `delivered`.
- `reservationState`: `held`, `released`, `committed`.
- `reconciliationRequired`: `'true'` or `'false'`.
- `page` & `pageSize`: Integer pagination (`meta: { page, pageSize, totalItems, totalPages, hasNextPage }`).

---

## 2. Architecture & State Management

### Adapter Layer (`src/services/adapters/ordersAdapter.js`)

- `createOrdersAdapter({ mode, isProduction, apiClient })` is wired in `DataAdapterProvider` (`src/context/DataAdapterContext.jsx`) and accessed via `useOrdersAdapter()` (`src/hooks/useOrdersAdapter.js`).
- When `import.meta.env.PROD === true` (`isProduction: true`), `effectiveMode` locks unconditionally to `'api'`. Zero synthetic order fixtures exist in the production bundle.
- In `DEV` preview mode (`mode: 'preview'`), `getOrderSummaryCounts` returns `{ available: false }` and `listOrders` / `getOrderDetail` throw HTTP `503 SERVICE_UNAVAILABLE` rather than fabricating transactional records.
- Aborted requests (`AbortError`) propagate cleanly through `useAsyncResource` and `getOrderSummaryCounts` so navigation never commits stale state.

### Distinct `503` vs Empty `200` Handling

- **HTTP `503 SERVICE_UNAVAILABLE`:** When `commerceWrites` is `false` (unprepared replica set or missing transactional indexes), `OrdersPage`, `ReconciliationPage`, and `OrderDetailPage` display a dedicated warning banner (`Transactional Commerce Storage Unavailable (HTTP 503)`) alongside a Retry action, never misrepresenting an uninitialized backend as an empty queue.
- **HTTP `200` with `items: []`:** Displays explicit `<EmptyState />` (`No matching orders found` or `No orders currently flagged for reconciliation`).

### Route Map (`src/routes/routes.jsx`)

- `/orders` -> `OrdersPage` (lazy-loaded): summary KPI strip (`getOrderSummaryCounts`), 5-axis Phase 17 filter bar, exact UUID lookup, pagination, and deep links to `/orders/:id` and `/orders/reconciliation`.
- `/orders/reconciliation` -> `ReconciliationPage` (lazy-loaded): forced `reconciliationRequired=true` queue, optional exact UUID filter, pagination, and supported `RECONCILIATION_REASON_DESCRIPTIONS` glossary (`payment-amount-or-currency-mismatch`, `payment-after-reservation`).
- `/orders/:id` -> `OrderDetailPage` (lazy-loaded): immutable snapshot inspection (`Order Overview`, `Purchased Items`, `Financial Summary (INR)`, `Payment & Reconciliation`, `Inventory Reservation`, `Fulfilment & Shipment`, `Audit Timeline`), all wrapped with accessible keyboard-focusable horizontal scroll containers (`tabIndex={0} role="region" aria-label="..."`).

---

## 3. Immutable Snapshot & Null Money Handling

- Line items on `OrderDetailPage` preserve historical purchase values (`quantity`, `unitPricePaise`, `lineSubtotalPaise`, `productTitleSnapshot`, `sku`, `options`) rather than re-reading live catalogue prices.
- Monetary fields use `formatMoneyOrUnknown` (`src/features/orders/orderMeta.js`), rendering integer INR paise via `formatInrFromPaise` when safe-integer values exist and `'Unavailable / Pending'` whenever a field is `null` or `undefined` (such as shipping/tax/payable fields pending commercial pricing rules).

---

## 4. Disabled & Blocked Operations

Per backend Phase 17 policy gates, the following remain strictly absent/disabled in the production Admin Console:

- Order placement (`POST /api/v1/orders`), payment initiation (`POST /api/v1/orders/:id/payment`), webhooks, and COD/tax/discount calculations.
- Sandbox-only endpoints (`/api/v1/admin/orders/reservations/expire`, `/:id/reconcile`, `/:id/fulfilment`, `/:id/cancellation`, `/:id/refund-request`) have **zero** UI buttons, forms, or production sandbox toggles in `frontend/admin/`.
- `refundState: 'requested'` is surfaced purely as a recorded request badge (`requested (no funds returned)`) with explicit notice that no funds have been settled.
