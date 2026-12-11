# Phase 18C Status — Phase 17 API Contract & Scope Boundary

**Source Reviewed:** `backend/docs/PHASE17_API_CONTRACT.md` & `backend/src/routes/v1/commerce.routes.js`  
**Current Admin Status:** Supported read-only order monitoring (`GET /api/v1/admin/orders`, `GET /api/v1/admin/orders/:id`) and reconciliation monitoring are live-connected in Phase 18C (`src/features/orders/**`, `src/services/adapters/ordersAdapter.js`). All sandbox-only and commercial mutations remain strictly excluded from the production admin UI pending owner commercial policy approval.

---

## 1. Classification of Phase 17 Administrator Endpoints

### A. Supported Administrator Reads (Initialized Storage)

| Endpoint                       | Request Constraints                                                                                                                                                                                                                                       | Response & UI Design Rules                                                                                                                                                                                                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/admin/orders`     | Exact public order ID (`id`), lifecycle filters (`orderState`, `paymentState`, `fulfilmentState`, `reservationState`), `reconciliationRequired`, and exact `page`/`pageSize` pagination (`meta { page, pageSize, totalItems, totalPages, hasNextPage }`). | **Strict non-PII rule:** No free-text search or customer-PII search; list summaries omit contact & delivery details. HTTP `503 SERVICE_UNAVAILABLE` from unprepared storage MUST render an explicit unavailable state (never disguised as empty history). Show an empty queue only on `200` with `items: []`. |
| `GET /api/v1/admin/orders/:id` | Public opaque order `id`.                                                                                                                                                                                                                                 | Order-scoped detail including immutable line snapshots (integer INR paise), `reservationState`, `provider` reference (when present), reconciliation reason, and audit history. Requires admin session; browser reads reject non-admin origins.                                                                |

### B. Sandbox-Only Administrator Actions (Disabled `503` Outside Isolated Sandbox)

All routes below require valid administrator session + exact configured `adminOrigin` (`CSRF_REJECTED` otherwise). In the running service pending commercial policy approval, properly formed authorized calls return `503 SERVICE_UNAVAILABLE`:

| Endpoint                                        | Sandbox Action Semantics                                                                                  | Production Policy Gate                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `POST /api/v1/admin/orders/reservations/expire` | Explicit reservation expiry worker trigger.                                                               | Disabled outside isolated sandbox until commercial reservations are approved.  |
| `POST /api/v1/admin/orders/:id/reconcile`       | Sandbox verified payment provider lookup reconciliation (`data` outcome + duplicate marker).              | Commercial payment provider unavailable (`PAYMENT_PROVIDER_UNAVAILABLE`).      |
| `POST /api/v1/admin/orders/:id/fulfilment`      | Directed transitions: `prepare`, `ship` (requires supplied carrier & tracking references), and `deliver`. | Commercial shipping & carrier integration pending (`SHIPPING_POLICY_PENDING`). |
| `POST /api/v1/admin/orders/:id/cancellation`    | Sandbox administrator cancellation workflow.                                                              | Commercial cancellation & returns policy pending.                              |
| `POST /api/v1/admin/orders/:id/refund-request`  | Records refund-request state only (**never moves funds**).                                                | Real refund execution disabled pending payment provider integration.           |

### C. Strictly Blocked / Non-Existent Commercial Operations

Per `backend/docs/PHASE17_API_CONTRACT.md`, the following **do not exist or remain blocked** and MUST stay disabled in the admin UI during Phase 18C planning:

- Generic order status `PATCH` endpoint (transitions are strictly directed sandbox actions).
- Live commercial order creation (`POST /orders`), payment capture/gateway execution (`POST /orders/:id/payment`, live webhooks), or trusted frontend success callbacks.
- Carrier rate quotes, shipping/tax calculations (`totals.payablePaise: null` in incomplete non-sandbox quotes), Cash on Delivery (COD), discounts, and real customer fund refunds.
- Customer PII directory/search endpoints (defer customer account management until dedicated GDPR/PII-scoped Phase 17/18 endpoints).

---

## 2. Phase 18C Implementation Summary & Remaining Gates

1. `OrdersPage`, `ReconciliationPage`, `OrderDetailPage`, and `OverviewPage` order KPI counts connect strictly in **read-only mode** (`GET /admin/orders` + `GET /admin/orders/:id`), distinguishing `503 SERVICE_UNAVAILABLE` from verified `200` empty state cleanly.
2. All commercial/sandbox action controls (`reservations/expire`, `reconcile`, `fulfilment`, `cancellation`, `refund-request`, shipping charges, taxes, COD, real refunds) remain excluded from the admin UI and production bundle with explicit notice banners (`Commercial Actions Disabled`).
3. Customer PII (`contact`, street lines, PIN codes) is stripped at the adapter boundary (`sanitizeOrderDetailForMonitoring`), retaining only non-identifying `deliveryRegion` (`city`, `state`, `country`). See `ADMIN_ORDER_INTEGRATION.md` and `ADMIN_TRANSACTIONAL_SECURITY.md`.
