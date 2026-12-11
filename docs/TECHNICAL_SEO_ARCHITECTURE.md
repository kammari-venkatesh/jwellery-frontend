# Technical SEO architecture (Phase 20B)

Status: **READY_FOR_REVIEW** (not approved). Scope: `frontend/client` only. No framework migration.

## 1. Strategy: build-time static heads on the existing SPA

The storefront remains a React 19 + Vite SPA (Vercel rewrites to `index.html`). Migrating to
SSR or Next.js was out of scope without owner approval. The least disruptive approach that crawlers
can read without running JavaScript is:

| Layer                   | What it does                                                                                                                                                          | Where                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Build-time static heads | For every known public route, emits `<route>.html` with its own title, description, robots, canonical, Open Graph and Twitter tags. All are marked `data-static-seo`. | `client/build/storefrontBuild.mjs` (`staticSeoPages`) |
| Generic fallback        | `index.html` serves unknown and dynamic routes (product pages, private pages). It carries a generic title and **no canonical**.                                       | same plugin                                           |
| Runtime metadata        | React 19 hoists each page's `<PageMeta>` tags into `<head>` after hydration. `main.jsx` removes the static tags first.                                                | `client/src/components/seo/PageMeta.jsx`              |
| robots.txt              | Written per build from the site configuration.                                                                                                                        | same plugin                                           |
| sitemap.xml             | Generated after the build from the **live public API**.                                                                                                               | `client/scripts/generate-sitemap.mjs`                 |

Vercel serves `shop/rings.html` for `/shop/rings` through `cleanUrls: true`. Rewrites only apply
when no file matches. This was verified locally with `vite preview` (real HTTP responses, see
`SEO_VALIDATION_REPORT.md`) and **must be re-verified on the first Vercel preview deployment**.

## 2. Site configuration (no hardcoded domain)

| Variable                  | Default | Effect                                                                                                                                                                                          |
| ------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_ORIGIN`        | unset   | Bare https origin, for example `https://www.<approved-domain>`. Anything with a path, query, credentials or `http:` is rejected. Without it, no canonical, `og:url` or JSON-LD URL is produced. |
| `VITE_ALLOW_INDEXING`     | unset   | The build is indexable **only** when this is `true` **and** the origin is valid.                                                                                                                |
| `VITE_SEO_PUBLISH_OFFERS` | unset   | When `true`, Product JSON-LD includes `Offer` data. It stays **off** while checkout is blocked (see §5).                                                                                        |
| `VITE_BUILD_SOURCEMAP`    | unset   | `hidden` emits maps for private upload only. They are never served by default.                                                                                                                  |

Behaviour of a **non-indexable build** (preview, staging, or any build without both variables):

- `robots.txt` is `User-agent: * / Disallow: /`.
- Every static head says `noindex, nofollow`. `main.jsx` keeps that static robots tag for the
  whole visit, so loading and error states, which render no metadata of their own, can never be
  indexed.
- `PageMeta` renders no robots tag at all, so every page has exactly one robots tag: the static
  `noindex, nofollow`. In an indexable build, the static tag is removed and `PageMeta` renders the
  page's own directive.
- Vercel also sends `X-Robots-Tag: noindex` on preview deployments by default. Owner: confirm
  that this platform setting is not disabled.

**Production deployment must set `VITE_SITE_ORIGIN` and `VITE_ALLOW_INDEXING=true` only on the
production environment.** Setting them in the Preview environment would make preview URLs indexable.

## 3. Route coverage and indexation rules

Defined in `client/src/seo/routeSeo.js` (pure data, kept in sync with `listingConfigs.js` and
`supportingPages.js` by unit tests):

| Route class                                                                                                   | Count                        | Robots                                                                                       | Canonical       |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- | --------------- |
| Home, all-jewellery, new arrivals, bestsellers, collections and gifting indexes                               | 6                            | index, follow                                                                                | self            |
| Category and subcategory listings                                                                             | 4 categories + subcategories | index, follow                                                                                | self (no query) |
| Collections, occasions, gifting edits                                                                         | per config                   | index, follow                                                                                | self            |
| Supporting pages (story, lookbook, assistance, FAQ, care, size guide, privacy, terms, cookies, accessibility) | 10                           | index, follow                                                                                | self            |
| `/shipping-info`, `/returns`, `/payment-info`                                                                 | 3                            | **noindex, follow** until the owner approves these policies                                  | self            |
| Filtered, sorted, paged or tracked listings (any query string)                                                | —                            | noindex, follow                                                                              | the clean path  |
| `/search`                                                                                                     | —                            | noindex, follow, and disallowed in robots.txt                                                | none            |
| Unknown listing context (for example `/shop/unknown`)                                                         | —                            | noindex, follow (soft-404 mitigation)                                                        | none            |
| Product pages (`/products/:slug`)                                                                             | from the API                 | index, follow when live; noindex, nofollow for "not found" or "unavailable"                  | self            |
| `/account/*`, `/bag`, `/wishlist`, `/checkout`, `/design-system`, `/preview`                                  | —                            | noindex, nofollow, disallowed in robots.txt; Vercel also sends `X-Robots-Tag` and `no-store` | none            |
| Unmatched URLs (404 page)                                                                                     | —                            | noindex, nofollow                                                                            | none            |

In total there are 50 static routes: 47 indexable and 3 `noindex, follow`.

### Soft 404s (known limitation)

A SPA on static hosting answers **HTTP 200** for every path. Unknown routes, missing products and
unknown listing contexts render a not-found view with `noindex`. Search engines treat that as a
soft 404, which is the accepted mitigation without a server. A true 404 status for missing
products needs edge middleware that asks the API. This is documented as a deployment follow-up and
was not built (no new infrastructure without approval).

## 4. Product pages and social previews

Product metadata is rendered at runtime from the live API: title from the product name,
description from the product description, canonical `/products/<slug>`, first image as `og:image`,
and Product and BreadcrumbList JSON-LD. Google renders JavaScript, so it sees this.
**Link-preview bots (WhatsApp, Facebook, X, LinkedIn) do not run JavaScript.** They see only the
generic fallback head (brand title, hero poster image). Per-product social cards need edge or server
metadata (Vercel middleware or an API-backed OG endpoint), which is an owner and infrastructure
decision. No product URL or product data is written at build time, so nothing static can go stale
when prices, stock or publication change.

## 5. Structured data

`client/src/seo/structuredData.js`. Every block is serialized with `<`, `>` and `&` escaped as `<`,
`>` and `&`, so catalogue text cannot close the `<script>` element (covered by a unit test).

| Type                   | Where                                        | Content                                                      |
| ---------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| Organization           | home                                         | name, url only                                               |
| WebSite + SearchAction | home                                         | `/search?q={search_term_string}`                             |
| BreadcrumbList         | listings, supporting pages, product pages    | absolute URLs, at least 2 crumbs                             |
| ItemList               | listings, after a successful live load       | product URLs with valid slugs only                           |
| Product                | live product pages only (never mock data)    | name, url, brand, description, images, category              |
| Offer                  | **only when `VITE_SEO_PUBLISH_OFFERS=true`** | INR, price from authoritative paise, SKU, InStock/OutOfStock |

Deliberately **never** emitted: AggregateRating, Review, gold purity, diamond or gemstone
specifications, certifications, shipping or return policies (`shippingDetails`,
`hasMerchantReturnPolicy`), contact details, physical locations, `priceValidUntil`. Offers stay off
while Place Order is disabled, because a rich result with a price implies the piece can be bought.

## 6. Sitemap

```
npm run build --workspace @jewellery/client     # with VITE_SITE_ORIGIN + VITE_ALLOW_INDEXING=true
node client/scripts/generate-sitemap.mjs --origin https://<approved-origin> \
  --api https://<api-host>/api/v1 --dist client/dist
```

- It refuses to run against a non-indexable build (robots.txt `Disallow: /`).
- It lists indexable static routes. Catalogue landing pages are included **only if the live API
  reports at least one product** for that scope, so there are no empty listings.
- It lists every published product slug from the public listing (the API already excludes drafts,
  archived and demonstration records) and rejects malformed slugs. There is no `lastmod`, because
  the API exposes no reliable date.
- The public listing caps at 50 pages × 48 = 2,400 products. A larger catalogue makes the script
  **fail** instead of publishing a silently truncated sitemap. That catalogue size needs a backend
  sitemap feed (a coordination item for Codex).
- It appends `Sitemap: <origin>/sitemap.xml` to robots.txt.

It must run in the deployment pipeline after the build, with network access to the production API.
Owner action: wire it into the Vercel build command once the API host is final.

## 7. Content accuracy findings (owner decisions, not changed)

The SEO layer writes its own neutral copy ("Current prices and availability are shown on each
piece.") and does **not** reuse these existing on-page strings:

- Listing intros and image alt text in `config/listingConfigs.js` mention "diamond settings" and
  "18k gold diamond". For an artificial-jewellery brand, these claims need verification or removal.
- The footer copyright says "Preview storefront — illustrative catalogue." It must change before launch.
- The newsletter success text says "Preview only".

Visible copy was not edited (design and content are protected). See
`STOREFRONT_PRODUCTION_READINESS.md`.
