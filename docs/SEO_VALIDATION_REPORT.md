# SEO validation report (Phase 20B)

Status: **READY_FOR_REVIEW**. The checks used a build with a placeholder origin
(`VITE_SITE_ORIGIN=https://www.example.com VITE_ALLOW_INDEXING=true`) served by `vite preview` on an
isolated port. The table below shows **real HTTP responses** (the HTML before JavaScript runs).
Canonicals are shown relative to the origin. Raw output: `frontend/artifacts/phase20b/`.

## 1. Default (non-indexable) build

Build with no SEO variables, as for preview and staging:

- `robots.txt` = `User-agent: *` / `Disallow: /`
- Every static head says `<meta name="robots" content="noindex, nofollow">`, and the page keeps
  it after hydration.
- 0 source maps, 0 demo product images, no mock product names in any JS chunk.

## 2. Indexable build: robots.txt

```
User-agent: *
Disallow: /account
Disallow: /bag
Disallow: /wishlist
Disallow: /checkout
Disallow: /search
Disallow: /design-system
Disallow: /preview
Allow: /
```

The sitemap generator appends `Sitemap: <origin>/sitemap.xml`. It was exercised by unit tests with
a stubbed API (populated and empty scopes, malformed slugs, catalogue over the cap). It was **not
run against a live production API**, because none exists yet.

## 3. Indexable build: static head per route (HTTP responses)

| Path                            | HTTP | Title                                                  | Robots          | Canonical                     |
| ------------------------------- | ---- | ------------------------------------------------------ | --------------- | ----------------------------- |
| `/`                             | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/shop`                         | 200  | All Jewellery · Ayra Artificial Jewellery              | index, follow   | /shop                         |
| `/new-arrivals`                 | 200  | New Arrivals · Ayra Artificial Jewellery               | index, follow   | /new-arrivals                 |
| `/bestsellers`                  | 200  | Forever Favourites · Ayra Artificial Jewellery         | index, follow   | /bestsellers                  |
| `/collections`                  | 200  | All Collections · Ayra Artificial Jewellery            | index, follow   | /collections                  |
| `/gifting`                      | 200  | Beautifully Given · Ayra Artificial Jewellery          | index, follow   | /gifting                      |
| `/shop/rings`                   | 200  | Rings · Ayra Artificial Jewellery                      | index, follow   | /shop/rings                   |
| `/shop/rings/solitaire`         | 200  | Solitaire Rings · Ayra Artificial Jewellery            | index, follow   | /shop/rings/solitaire         |
| `/shop/rings/bands`             | 200  | Bands · Ayra Artificial Jewellery                      | index, follow   | /shop/rings/bands             |
| `/shop/rings/stackable`         | 200  | Stackable Rings · Ayra Artificial Jewellery            | index, follow   | /shop/rings/stackable         |
| `/shop/rings/statement`         | 200  | Statement Rings · Ayra Artificial Jewellery            | index, follow   | /shop/rings/statement         |
| `/shop/rings/everyday`          | 200  | Everyday Rings · Ayra Artificial Jewellery             | index, follow   | /shop/rings/everyday          |
| `/shop/earrings`                | 200  | Earrings · Ayra Artificial Jewellery                   | index, follow   | /shop/earrings                |
| `/shop/earrings/stud`           | 200  | Stud Earrings · Ayra Artificial Jewellery              | index, follow   | /shop/earrings/stud           |
| `/shop/earrings/hoop`           | 200  | Hoop Earrings · Ayra Artificial Jewellery              | index, follow   | /shop/earrings/hoop           |
| `/shop/earrings/drop`           | 200  | Drop Earrings · Ayra Artificial Jewellery              | index, follow   | /shop/earrings/drop           |
| `/shop/earrings/everyday`       | 200  | Everyday Earrings · Ayra Artificial Jewellery          | index, follow   | /shop/earrings/everyday       |
| `/shop/necklaces`               | 200  | Necklaces · Ayra Artificial Jewellery                  | index, follow   | /shop/necklaces               |
| `/shop/necklaces/pendant`       | 200  | Pendant Necklaces · Ayra Artificial Jewellery          | index, follow   | /shop/necklaces/pendant       |
| `/shop/necklaces/chain`         | 200  | Chain Necklaces · Ayra Artificial Jewellery            | index, follow   | /shop/necklaces/chain         |
| `/shop/necklaces/layering`      | 200  | Layering Necklaces · Ayra Artificial Jewellery         | index, follow   | /shop/necklaces/layering      |
| `/shop/necklaces/statement`     | 200  | Statement Necklaces · Ayra Artificial Jewellery        | index, follow   | /shop/necklaces/statement     |
| `/shop/bracelets`               | 200  | Bracelets · Ayra Artificial Jewellery                  | index, follow   | /shop/bracelets               |
| `/shop/bracelets/tennis`        | 200  | Tennis Bracelets · Ayra Artificial Jewellery           | index, follow   | /shop/bracelets/tennis        |
| `/shop/bracelets/bangle`        | 200  | Bangle Bracelets · Ayra Artificial Jewellery           | index, follow   | /shop/bracelets/bangle        |
| `/shop/bracelets/chain`         | 200  | Chain Bracelets · Ayra Artificial Jewellery            | index, follow   | /shop/bracelets/chain         |
| `/shop/bracelets/everyday`      | 200  | Everyday Bracelets · Ayra Artificial Jewellery         | index, follow   | /shop/bracelets/everyday      |
| `/collections/signature`        | 200  | Signature Collection · Ayra Artificial Jewellery       | index, follow   | /collections/signature        |
| `/collections/everyday-gold`    | 200  | Everyday Gold · Ayra Artificial Jewellery              | index, follow   | /collections/everyday-gold    |
| `/collections/modern-heirlooms` | 200  | Modern Heirlooms · Ayra Artificial Jewellery           | index, follow   | /collections/modern-heirlooms |
| `/collections/bridal`           | 200  | Vows in Light · Ayra Artificial Jewellery              | index, follow   | /collections/bridal           |
| `/occasions/wedding`            | 200  | Wedding Jewellery · Ayra Artificial Jewellery          | index, follow   | /occasions/wedding            |
| `/occasions/everyday`           | 200  | Everyday Jewellery · Ayra Artificial Jewellery         | index, follow   | /occasions/everyday           |
| `/occasions/celebrations`       | 200  | Celebrations Jewellery · Ayra Artificial Jewellery     | index, follow   | /occasions/celebrations       |
| `/gifting/for-her`              | 200  | Gifts for Her · Ayra Artificial Jewellery              | index, follow   | /gifting/for-her              |
| `/gifting/anniversary`          | 200  | Anniversary Gifts · Ayra Artificial Jewellery          | index, follow   | /gifting/anniversary          |
| `/gifting/birthday`             | 200  | Birthday Gifts · Ayra Artificial Jewellery             | index, follow   | /gifting/birthday             |
| `/story`                        | 200  | Beauty in Every Detail. · Ayra Artificial Jewellery    | index, follow   | /story                        |
| `/lookbook`                     | 200  | Style Edit & Lookbook · Ayra Artificial Jewellery      | index, follow   | /lookbook                     |
| `/assistance`                   | 200  | Personal Assistance · Ayra Artificial Jewellery        | index, follow   | /assistance                   |
| `/faq`                          | 200  | Frequently Asked Questions · Ayra Artificial Jewellery | index, follow   | /faq                          |
| `/shipping-info`                | 200  | Delivery & Packaging · Ayra Artificial Jewellery       | noindex, follow | /shipping-info                |
| `/returns`                      | 200  | Returns & Exchanges · Ayra Artificial Jewellery        | noindex, follow | /returns                      |
| `/payment-info`                 | 200  | Shopping & Payments · Ayra Artificial Jewellery        | noindex, follow | /payment-info                 |
| `/care`                         | 200  | Quality, Materials & Care · Ayra Artificial Jewellery  | index, follow   | /care                         |
| `/size-guide`                   | 200  | Size Guide · Ayra Artificial Jewellery                 | index, follow   | /size-guide                   |
| `/privacy`                      | 200  | Privacy Policy · Ayra Artificial Jewellery             | index, follow   | /privacy                      |
| `/terms`                        | 200  | Terms of Use · Ayra Artificial Jewellery               | index, follow   | /terms                        |
| `/cookies`                      | 200  | Cookie Preferences · Ayra Artificial Jewellery         | index, follow   | /cookies                      |
| `/accessibility`                | 200  | Accessibility Statement · Ayra Artificial Jewellery    | index, follow   | /accessibility                |
| `/products/synthetic-piece`     | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/shop/unknown`                 | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/account/sign-in`              | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/checkout`                     | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/search?q=ring`                | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |
| `/no-such-page`                 | 200  | Ayra Artificial Jewellery                              | index, follow   | —                             |

How to read the last six rows: they are served the **generic fallback** `index.html`, which has no
canonical and `index, follow` on purpose:

- Product pages are served this way, so a fallback `noindex` would make every product unindexable.
- `/account*`, `/checkout`, `/bag`, `/wishlist` and `/search` are disallowed in robots.txt, so
  compliant crawlers never fetch them. Vercel also sends `X-Robots-Tag: noindex, nofollow` for the
  first four.
- After rendering, React sets the final values: `noindex, nofollow` for private pages, the 404 page
  and missing products; `noindex, follow` for unknown listings and search; self canonical plus
  Product JSON-LD for live products. Google indexes the rendered page.
- The home page (`/`) gets its canonical at runtime. The fallback cannot carry `/` as a canonical
  because it serves every unknown path.

## 4. Runtime metadata (unit-tested, `src/tests/phase20bSeo.test.jsx`, 19 tests)

- Origin parsing rejects `http:`, paths, credentials and `javascript:`. Indexing needs both variables.
- `PageMeta`: title, description, robots, canonical, Open Graph and Twitter tags, JSON-LD. In a
  non-indexable configuration, a page has exactly one robots tag, the static `noindex, nofollow`.
- JSON-LD escaping (the `</script>` injection test). No Offer, rating, review, shipping, return,
  gold or diamond text by default. Offers use authoritative paise and catalogue availability only
  when enabled. Product URLs need a valid slug (a malformed slug produces no URL; this caught a
  `/products/undefined` bug during the phase).
- Route coverage: every category, subcategory, collection, occasion and gifting slug in `routeSeo`
  resolves in `listingConfigs`. The supporting-page SEO keys equal the routed supporting paths, and
  their titles equal the page titles. No private path appears in the static routes.
- No snippet contains "diamond", "18k", "solid gold", "certified", "guarantee", "free delivery",
  "free shipping", "hallmark" or "in stock".
- Any query string on a listing → `noindex, follow`.

## 5. Not validated here

- Google Rich Results Test and Search Console: they need a public URL. Run them on the first
  production deployment.
- Vercel `cleanUrls` behaviour and response headers: verified only with `vite preview` locally.
- Social link previews (see TECHNICAL_SEO_ARCHITECTURE §4: they show the generic card only).
