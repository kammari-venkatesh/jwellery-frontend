# Admin Inventory Integration Guide (Phase 18B)

**Backend Architecture Reference:** `backend/docs/INVENTORY_API_ARCHITECTURE.md`, `backend/src/services/catalogue/inventory.js`  
**Frontend Implementation:** `frontend/admin/src/features/inventory/InventoryPage.jsx`, `frontend/admin/src/services/adapters/apiCatalogueAdapter.js`

---

## 1. Authoritative Stock Model & Missing Row Semantics

- Every variant holds at most one `Inventory` ledger row with safe integers:
  - `availableStock` (purchasable unreserved units)
  - `reservedStock` (held by checkout/orders)
  - `totalStock = availableStock + reservedStock`
- Variants without an `Inventory` document report `initialized: false`, `availableStock: 0`, `reservedStock: 0`, and render explicitly as **Missing Inventory (Unavailable)** rather than unlimited stock or silent zeroes.
- `GET /api/v1/admin/inventory` returns paged balances across variants along with `lastAdjustment { delta, reason, actorId, at }`, surfaced transparently in the **Latest Recorded Variant Adjustments** panel without fabricating full historical logs.
- Direct single-variant lookups (`Lookup Variant` when entering a variant ID) invoke `GET /api/v1/admin/inventory/:variantId`.

---

## 2. Retry-Safe Idempotent Stock Adjustments

`POST /api/v1/admin/inventory/:variantId/adjustments` requires:

- JSON Body: `{ delta: integer !== 0, reason: string (1–300 chars) }`
- Header: `Idempotency-Key` matching `/^[A-Za-z0-9._:-]{8,128}$/`

### Frontend Idempotency Lifecycle (`InventoryPage.jsx`)

1. **Key Generation:** Opening the `Adjust Stock` modal generates a fresh `p18b-<crypto.randomUUID()>` key displayed cleanly in the dialog.
2. **Bidirectional Delta & Target Sync:** Editing either **Adjustment Delta (+/- units)** (`#inv-delta`) or **New availableStock** (`#inv-next`) keeps both inputs synchronized cleanly against the current `availableStock` baseline and rotates the `Idempotency-Key` automatically because the intended mutation changed. Editing `#inv-reason` likewise rotates the key.
3. **Zero-Delta & Negative-Stock Guards:** `delta === 0` or negative resulting stock is rejected immediately before issuing an HTTP request. Backend negative resulting balances also enforce `409 STOCK_CONFLICT`.
4. **Transient Retry Replay Protection:** If a submission fails (e.g., network error or `503`), the modal stays open and **retains the exact `Idempotency-Key`**, switching the primary CTA to **Retry Same Request**. Re-submitting replays the same `Idempotency-Key` + `{ delta, reason }` so MongoDB returns the original 7-day idempotency receipt without double-counting units. Reusing an active key with a different payload triggers `409 STOCK_CONFLICT`.
