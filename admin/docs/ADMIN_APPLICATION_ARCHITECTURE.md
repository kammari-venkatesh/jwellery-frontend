# AYRA Admin Application Architecture (Phase 18A)

**Location:** `frontend/admin/`
**Design Reference:** `../sigma-creative-staging/admin-design/mockups/index.html` (Round 2)
**Status:** Phase 18A Foundation — Design System Translated to React, Route Lazy Loading & Schema-Aligned Adapters

---

## 1. Directory & Module Architecture

```text
frontend/admin/src/
├── app/
│   └── router.js                     # createBrowserRouter(routes)
├── components/
│   ├── feedback/                     # Preserved Phase 00 ErrorBoundary, ErrorFallback, RouteErrorPage
│   └── ui/                           # Reusable Badge, NoticeBanner, PageHeader, Modal/ConfirmDialog, StateBlocks/Pagination
├── config/
│   ├── brand.js                      # AYRA wordmark, Artificial Jewellery descriptor, India/INR approved metadata
│   └── env.js                        # resolveAdminEnv(): strictly locks dataMode='api' & allowDevPreview=false in PROD
├── context/
│   ├── AuthContext.jsx               # Session lifecycle, fail-closed checks, logout, password reset, DEV-only preview gate
│   └── DataAdapterContext.jsx        # Dependency-injected repository boundary
├── data/
│   └── mockSeed.js                   # Isolated DEV-only demonstration fixtures mirroring Phase 14 Mongoose schemas
├── features/
│   ├── auth/                         # LoginPage (standalone card, email/password, reset mode, fail-closed error banners)
│   ├── dashboard/                    # OverviewPage (status strip, health/readiness probes, Phase 17 unavailable guards)
│   ├── products/                     # ProductsPage, ProductEditorPage (tabbed + dirty protection), VariantsPage
│   ├── categories/                   # CategoriesPage (strict 2-level hierarchy, archive confirmation)
│   ├── collections/                  # CollectionsPage (membership derived via Product.collectionIds[])
│   ├── inventory/                    # InventoryPage (availableStock, reservedStock, missing row = unavailable, preview adjust)
│   ├── media/                        # MediaLibraryPage (isolated manifest viewer, dimension/zoom gate, no Cloudinary creds)
│   └── provisional/                  # OrdersPages, CustomersPages, SettingsPage (explicit unavailable/read-only boundaries)
├── hooks/
│   ├── useAsyncResource.js           # Shared race-safe loader/error/retry hook
│   ├── useAuth.js
│   ├── useBackendStatus.js           # Existing GET /api/v1/health & GET /api/v1/ready probe polling
│   └── useCatalogueAdapter.js
├── layouts/
│   ├── AdminLayout/                  # Persistent sidebar rail, < 1024px Escape-dismissible drawer, topbar, #main-content skip link
│   └── ProtectedRoute.jsx            # Fail-closed route barrier requiring resolved server/adapter `administrator`
├── pages/
│   └── NotFoundPage/                 # 404 route inside authenticated shell
├── routes/
│   └── routes.jsx                    # Route table with React.lazy() + Suspense route-level code splitting
├── services/
│   ├── apiClient.js                  # Shared @jewellery/shared/api fetch boundary (credentials: 'same-origin')
│   ├── systemService.js              # /health & /ready wrappers
│   └── adapters/
│       ├── authAdapter.js            # Phase 15 auth adapter (PROD fail-closed) + DEV-only preview session
│       └── catalogueAdapter.js       # Repository boundary (mock preview in DEV vs Phase 16 API interface)
├── styles/                           # Global tokens/fonts/reset import + operational Inter typography + shared adminUi module
└── utils/
    └── formatters.js                 # INR<->paise safe integer conversion, optionKey derivation, slug/SKU/HTTPS validators
```

---

## 2. Routes

| Route                                   | View                                  | Auth Gate        | Notes                                                                                                                              |
| --------------------------------------- | ------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/login`                                | `LoginPage`                           | Public           | Standalone Warm Ivory sign-in + reset entry point (`POST /auth/password-reset`). Zero public signup or invented MFA.               |
| `/`                                     | `OverviewPage`                        | `ProtectedRoute` | Live API/DB probes + catalogue readiness strip + explicit Phase 17 unavailable revenue/orders notices.                             |
| `/catalog/products`                     | `ProductsPage`                        | `ProtectedRoute` | Filter, search, sort, deterministic pagination, archive confirmation (`status: 'archived'`).                                       |
| `/catalog/products/new`                 | `ProductEditorPage`                   | `ProtectedRoute` | Draft creation workflow with required/optional validation, error summary, and unsaved-changes guard (`useBlocker` + Cancel modal). |
| `/catalog/products/:id`                 | `ProductEditorPage`                   | `ProtectedRoute` | Edit existing product across 4 logical tabs (`Basic`, `Materials & Stones`, `Photography`, `Variants & Stock`).                    |
| `/catalog/products/:productId/variants` | `VariantsPage`                        | `ProtectedRoute` | Explicit variant editor, INR-paise calculator, reserved option key check, duplicate `{ productId, optionKey }` detection.          |
| `/catalog/categories`                   | `CategoriesPage`                      | `ProtectedRoute` | Two-level category/subcategory tree (`parentId` immutable on edit, archive over delete).                                           |
| `/catalog/collections`                  | `CollectionsPage`                     | `ProtectedRoute` | Collection CRUD preview + archive confirmation.                                                                                    |
| `/catalog/inventory`                    | `InventoryPage`                       | `ProtectedRoute` | SKU lookup, missing-inventory non-sellable state, provisional stock adjustment preview + audit log.                                |
| `/media`                                | `MediaLibraryPage`                    | `ProtectedRoute` | Manifest inspector (`864×1152` mobile-only vs `>= 2000px` desktop zoom gate), conceptual provenance badges.                        |
| `/orders`, `/orders/:id`                | `OrdersPage`, `OrderDetailPage`       | `ProtectedRoute` | Phase 17 provisional shells (no fake orders, no refunds or fulfilment mutations).                                                  |
| `/customers`, `/customers/:id`          | `CustomersPage`, `CustomerDetailPage` | `ProtectedRoute` | Phase 15/17 unavailable placeholders (no PII exposed).                                                                             |
| `/settings`                             | `SettingsPage`                        | `ProtectedRoute` | Approved read-only config (`AYRA`, `India`, `INR`, guest checkout enabled) + deferred policy list.                                 |

---

## 3. Shared Design System Usage & Deviation Notes

- Reuses `@jewellery/shared/styles/fonts.css`, `tokens.css`, `reset.css`, and `accessibility.css` with zero edits to `frontend/shared/`.
- Preserves the Champagne & Ivory palette (`#FAF8F3`, `#E9DFD0`, `#B69B69`, `#302A24`, `#FFFFFF`, `#74603D`).
- Applies `Inter` (`400/500/600` + `tabular-nums`) for operational tables, badges, inputs, and dense page headers; reserves `Marcellus` (`[data-brand-mark]`) strictly for the `AYRA` brand wordmark in the sidebar rail and `/login` lockup.
- Uses thin-stroke `lucide-react` (`strokeWidth={1.5}`) icons matching storefront weight.
- Status indicators (`active`, `draft`, `archived`, `in_stock`, `out_of_stock`, `Missing Inventory`) combine accessible semantic contrast tints (`>= 4.5:1`) with explicit text labels (never colour alone).

---

## 4. Product Editor, Variant & Inventory Design Rules

- **Optional Supplier Specs:** `baseMaterial`, `finish`, `plating`, and `decorativeStones[]` stay optional rather than forcing users to invent metal purities or gemstone claims before physical supplier verification.
- **No Auto-Combinatorial Variants:** `VariantsPage` lets owners configure explicit option sets (`finish`, `size`, `lengthMm`, or custom `{ name, value }` rejecting reserved prefixes `finish`, `size`, `length`) rather than generating invalid cartesian matrices.
- **Opaque Variant IDs:** Frontend checks never assume `variantId` starts with `productId`.
- **Integer Paise Storage:** All money inputs convert validated rupees (max 2 decimals) into non-negative safe integers (`pricePaise`) before passing down the adapter boundary.
- **Inventory Fidelity:** Variants lacking an `Inventory` document render `Missing Inventory (Unavailable)` and never default to unlimited sellable stock.

---

## 5. Confirmed vs Provisional Functionality

- **Confirmed Live Runtime:** `GET /api/v1/health`, `GET /api/v1/ready`, Phase 15 authentication contract schema (`GET /auth/session`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/password-reset`).
- **Prepared for Phase 16 (API Adapter Interfaces Ready; Mock Preview in Dev Only):** Products, Variants, Categories, Collections, Inventory balances.
- **Deferred to Phase 17 / Future Decisions:** Live Admin CRUD write endpoints, Inventory stock reservations & adjustment logs, Orders, Payments, Refunds, Shipping charges/COD/GST policies, Cloudinary media uploads, Email verification provider.
