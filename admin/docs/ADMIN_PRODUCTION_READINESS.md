# AYRA Admin Production Readiness Assessment (Phase 20C)

**Status:** Hardened Admin SPA Ready for Owner Review (Not Production Deployable Until Commercial & Infrastructure Gates Clear)

---

## 1. Verified Admin Application Controls

| Control / Invariant                                                    | Verification Status | Evidence                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No production demo catalogue (`mockSeed` / `mockCatalogueAdapter`)** | Verified            | `import.meta.env.PROD` locks `dataMode: 'api'` in `env.js`; `grep` against `dist/assets/` finds 0 fixture strings.                                                                                                                                                                       |
| **No synthetic order fallback**                                        | Verified            | `ordersAdapter.js` omits any order fixture generator; unprepared backend renders explicit HTTP `503` storage notice rather than empty queue.                                                                                                                                             |
| **No developer authentication bypass**                                 | Verified            | `LoginPage` dev preview controls gated behind `import.meta.env.DEV && isPreviewCapable`; `localStorage`/`sessionStorage`/query tamper checks fail closed (`verifyRealAdminAuth.mjs`, `admin.spec.js`).                                                                                   |
| **No sandbox mutation controls in production bundle**                  | Verified            | Zero buttons, forms, or API calls for `/reservations/expire`, `/:id/reconcile`, `/:id/fulfilment`, `/:id/cancellation`, or `/:id/refund-request` exist in `frontend/admin/src` or compiled `dist/assets/`.                                                                               |
| **No exposed source maps or embedded credentials**                     | Verified            | `vite.config.js` disables production sourcemaps (`sourceMapCount: 0`); zero hardcoded credentials or TOTP secrets.                                                                                                                                                                       |
| **Mandatory TOTP & Fail-Closed Cookie Auth**                           | Verified            | HttpOnly cookie (`ayra_session` / `__Host-ayra_session`), 4-hour expiry (`14400s`), `requireRole('admin')`, exact `adminOrigin`, immediate `401` expiry redirect, `0` remaining DB sessions after Sign Out.                                                                              |
| **Route-Level Code Splitting & Lazy Loading**                          | Verified            | 20 lazy JS chunks (`LoginPage`, `OverviewPage`, `ProductsPage`, `ProductEditorPage`, `VariantsPage`, `CategoriesPage`, `CollectionsPage`, `InventoryPage`, `MediaLibraryPage`, `OrdersPage`, `ReconciliationPage`, `OrderDetailPage`, `CustomersPages`, `SettingsPage`, `NotFoundPage`). |
| **WCAG 2.2 AA Accessibility & Multi-Viewport Fit**                     | Verified            | `@axe-core/playwright` (`0` violations) and `scrollWidth <= clientWidth` across `320`, `390`, `480`, `768`, `1024`, `1280`, `1440`, `1920px`, plus keyboard `Tab` focus traps (`Modal`) and mobile drawer focus restoration (`AdminLayout`).                                             |

---

## 2. Explicit Remaining Commercial & Infrastructure Blockers

The admin workspace cannot yet operate live commercial order fulfilment or payments in production due to the following unresolved backend and business-policy gates (per `SettingsPage.jsx`, `PHASE17_HANDOVER.md`, and `PHASE18C_ORDER_READINESS.md`):

1. **Payment Gateway Provider & Settlement Workflows:** Commercial payment capture, webhooks, reconciliation execution (`POST /admin/orders/:id/reconcile`), and real money refunds (`refundState: requested` only records operator/customer intent) remain unapproved and disabled.
2. **Shipping, Carrier Integration & PIN Serviceability:** Shipping pricing (`totals.shippingPaise: null`), carrier integration, and automated shipment transitions remain deferred.
3. **Tax / GST Rules & Commercial Order Placement:** Inclusive/exclusive tax policies, discounts, COD eligibility, and live storefront order placement remain blocked in backend configuration.
4. **Email Verification & Transactional Mailer:** Production email delivery provider for administrator recovery and customer onboarding awaits infrastructure configuration.
5. **Provisioned Production Replica Set & Index Sync:** Backend `catalogueWrites` and `commerceWrites` require replica-set MongoDB deployment and reviewed index synchronization (`PHASE16`/`PHASE17` handover guides); otherwise admin writes/orders degrade cleanly to HTTP `503`.
6. **Customer Directory (PII-Scoped Phase):** `CustomersPage` and `CustomerDetailPage` remain intentionally non-connected pending privacy/retention policy authorization.
7. **Consolidated Storefront E2E Status:** While `tests/e2e/admin.spec.js` passes cleanly (`36/36` on `--repeat-each=3`), consolidated full-repo `tests/e2e` includes 19 failing storefront Phase 12/19A specs pending Claude's Phase 19C storefront work.
