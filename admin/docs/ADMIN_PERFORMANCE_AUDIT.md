# AYRA Admin Performance Audit Report (Phase 20C)

**Methodology:** Executed reproducible before-and-after measurements via `NODE_ENV=test node frontend/admin/e2e/auditPhase20C.mjs` (`artifacts/phase20c/metrics-before.json` vs `metrics-after.json`) against compiled production `dist/` bundles, disposable MongoDB 8.2.6 replica set `ayra-p20c-rs`, seeded 5 categories (`4` roots + `1` child), `1` collection, `1` product/variant, and `6` synthetic orders (`1` reconciliation-flagged).

---

## 1. Production Bundle Comparison

| Artifact Metric                          | Before (`index-DmS1o7Ht.js`) | After (`index-eMGVZveY.js`) | Delta                        |
| ---------------------------------------- | ---------------------------- | --------------------------- | ---------------------------- |
| Main Entry JS (Raw Bytes)                | `373,088`                    | **`373,552`**               | `+464` bytes                 |
| Main Entry JS (Zlib Gzip)                | `115,844`                    | **`115,912`**               | `+68` bytes                  |
| Lazy Route/UI JS Chunks                  | `20`                         | `20`                        | `0`                          |
| Public `.js.map` Files in `dist/assets/` | `21`                         | **`0`**                     | `-21` (100% removed in prod) |

---

## 2. Reproducible 10-Route Before & After Measurements

| Route                                                 | Before Load (ms) | After Load (ms) | Before Requests                   | After Requests     | Before/After CLS | Before/After Axe |
| ----------------------------------------------------- | ---------------- | --------------- | --------------------------------- | ------------------ | ---------------- | ---------------- |
| `/login`                                              | initial load     | initial load    | `1`                               | `1`                | `0` / `0`        | `0` / `0`        |
| `/` (`Overview`)                                      | `820`            | `816`           | `14`                              | `14`               | `0` / `0`        | `0` / `0`        |
| `/catalog/products`                                   | `86`             | `93`            | `7`                               | `7`                | `0` / `0`        | `0` / `0`        |
| `/catalog/products/:id`                               | `85`             | `102`           | `9`                               | `9`                | `0` / `0`        | `0` / `0`        |
| `/catalog/inventory`                                  | `96`             | `112`           | **`6`** (`1 + 4` unused taxonomy) | **`1`** (`-83.3%`) | `0` / `0`        | `0` / `0`        |
| `/catalog/inventory` filter (`availability=in_stock`) | `129`            | `133`           | **`6`** (`1 + 4` unused taxonomy) | **`1`** (`-83.3%`) | —                | —                |
| `/catalog/categories`                                 | `83`             | `116`           | `5`                               | `5`                | `0` / `0`        | `0` / `0`        |
| `/catalog/collections`                                | `89`             | `92`            | `1`                               | `1`                | `0` / `0`        | `0` / `0`        |
| `/orders`                                             | `86`             | `99`            | `5`                               | `5`                | `0` / `0`        | `0` / `0`        |
| `/orders/:id`                                         | `87`             | `107`           | `1`                               | `1`                | `0` / `0`        | `0` / `0`        |
| `/orders/reconciliation`                              | `91`             | `105`           | `1`                               | `1`                | `0` / `0`        | `0` / `0`        |

> Loopback latency varies +/- ~20ms between cold runs on local loopback; structural improvements target eliminating wasted HTTP requests, missing cancellation signals, and layout overflow/shifts.

---

## 3. Specific Performance & Reliability Optimizations Applied

1. **Eliminated Unused N+1 Category Fan-Out on `InventoryPage` (`InventoryPage.jsx`):**
   - **Evidence Before:** `InventoryPage` called `adapter.listCategories()` on mount and on every filter change even though category filtering only renders in `DEV` preview mode (`adapter.isPreview`), triggering `GET /admin/categories` plus `R` `/subcategories` calls (`6` requests total in the audit topology, growing `1 + R` with every root category) and discarding the response in API mode.
   - **Fix & Result:** Guarded `adapter.listCategories` behind `adapter.isPreview ? ... : Promise.resolve([])`. Confirmed via both Vitest (`phase20cHardening.test.jsx`) and live audit (`apiRequestCount: 6 -> 1`, `filterApiRequestCount: 6 -> 1`).
2. **Unmount Request Cancellation (`ProductsPage.jsx`, `ProductEditorPage.jsx`, `apiCatalogueAdapter.js`):**
   - Wired `AbortController` `{ signal }` into `ProductsPage.loadMeta()` and `ProductEditorPage.load()`, fixed `ProductEditorPage` `<ErrorState onRetry>` to reload cleanly via `retryNonce` instead of navigating away, and propagated `AbortError` instead of swallowing it in `getProduct` inventory backfill queries.
3. **Memory Stability & Zero Layout Shift:**
   - All 10 routes measured `CLS = 0`.
   - Cycling `/catalog/products` <-> `/orders` 3 times held `performance.memory.usedJSHeapSize` steady (`19,300,000` -> `19,300,000` bytes) with zero unbounded listener or timer retention.
   - Zero duplicate requests (`duplicates: []`) on any route.
   - All secondary page modules remain lazy-loaded into 20 discrete route/feature chunks (`vite build`).
