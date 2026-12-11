# Admin Catalogue Operations Guide (Phase 18B)

This document details every operational workflow verified live across Categories, Subcategories, Collections, Products, Variants, Media References, and Archive Lifecycle rules.

---

## 1. Taxonomy Management (`CategoriesPage.jsx`, `CollectionsPage.jsx`)

- **Two-Level Hierarchy:** Root categories use `/admin/categories` (`parentId: null`). Scoped subcategories are nested cleanly at `/admin/categories/:slug/subcategories` and normalized onto `{ id: slug, slug, parentSlug }` in React state.
- **Draft-First Creation with Optional Activation:** `POST /admin/categories`, `POST .../subcategories`, and `POST /admin/collections` create records as `draft` per `taxonomyCreate` `.strict()` validation. Selecting `active` in the modal cleanly executes an immediate follow-up `PATCH` `{ status: 'active' }`.
- **Published Slug Lock & Dependency Archive Guard:** Editing an `active` category or collection locks its `slug` input (`applyLifecycle`), and archiving a category with active/draft children or products surfaces backend `409 CATALOGUE_CONFLICT` without mutating state.

---

## 2. Product Creation, Editing, Publication & Archival (`ProductsPage.jsx`, `ProductEditorPage.jsx`)

1. **Creating a Draft (`POST /admin/products`):**
   - Required fields: `name`, `slug`, `category` (root slug), `description`.
   - Optional fields cleanly omitted when blank: `id` (`publicId`), `subcategory`, `collections[]`, `tags[]`, `baseMaterial`, `finish`, `plating`, `decorativeStones[]`, `bestsellerRank`.
   - `specificationsVerified`: Client & server require at least one of `baseMaterial`, `plating`, or `decorativeStones` before attesting.
   - Drafts remain hidden (`404`) from public `GET /api/v1/products/:slug`.
2. **Photography Validation (`C. Photography` Tab & `MediaLibraryPage.jsx`):**
   - Validates `https:` protocol, credential-free origin, zero query strings (`?`), zero hash fragments (`#`), non-empty descriptive `alt`, and at most one image assigned `role: 'primary'` (`checkImages`).
   - Approved origins must match server `CATALOGUE_MEDIA_ORIGINS`.
3. **Publication (`PATCH /admin/products/:id` `{ status: 'active' }`):**
   - Backend enforces active category/subcategory/collections, `>= 1` approved primary image, and `>= 1` active variant with a valid INR integer paise price (`409 CATALOGUE_CONFLICT` surfaced directly on missing prerequisites).
   - Once published, operators can verify storefront availability directly via **Verify Storefront Public API** (`GET /api/v1/products/:slug`).
4. **Search, Filtering & Terminal Archive:**
   - Default & status-filtered browsing (`All | draft | active | archived`) queries `GET /admin/products`.
   - Keyword search (`q`), category/collection filters, and price/bestselling/newest/relevance sorting query `GET /search` and `GET /products` cleanly.
   - Archiving (`PATCH /admin/products/:id` `{ status: 'archived' }`) removes the item from public storefront APIs (`404`), retains it in Admin `status=archived` filter, and locks `ProductEditorPage` & `VariantsPage` read-only (`Archived Record (Read-Only)`).

---

## 3. Explicit Variant Matrix (`VariantsPage.jsx`)

- **Option Normalization:** `options` strictly strips `null` keys (sending only set `finish`, `size`, `lengthMm`, `other[]`), guarding reserved `other` option names (`finish`, `size`, `length` prefixes) and duplicate `{ productId, optionKey }` tuples.
- **INR Precision:** `rupeesToPaise()` converts valid up-to-2-decimal INR amounts (`4999.50` -> `499950` paise) cleanly while rejecting sub-paise decimals (`12.345`), scientific notation, or negatives.
- **Sale Eligibility Rule:** `saleEnabled: true` requires variant `status === 'active'`; new active variants chain `POST .../variants` followed cleanly by `PATCH .../variants/:variantId` `{ status: 'active', saleEnabled: true }`.
