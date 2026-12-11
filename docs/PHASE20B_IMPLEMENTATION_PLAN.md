# Phase 20B implementation plan: storefront security, SEO, performance & production readiness

Ownership: `frontend/client/` and client tests and docs and artifacts. Not touched: `backend/`,
`frontend/admin/`, root `frontend/vercel.json`, shared packages, dependencies.

## Prioritized audit → work items

| Priority | Area         | Item                                                                              | Outcome                                                                                 |
| -------- | ------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| P0       | Security     | Public source maps shipped                                                        | Disabled by default (`hidden` opt-in)                                                   |
| P0       | Privacy      | Recently viewed survives sign-out and account switch                              | Cleared on customer change, with a test                                                 |
| P0       | SEO / safety | Preview builds indexable if `noindex` is removed; canonical from the current host | Env-gated indexing, configured origin only                                              |
| P1       | Security     | No security headers                                                               | CSP and hardening headers in `client/vercel.json`                                       |
| P1       | Assets       | Demo photos and mock catalogue in production                                      | Production stub plugin                                                                  |
| P1       | SEO          | No per-route metadata for non-JS crawlers                                         | Build-time static heads, 50 routes                                                      |
| P1       | SEO          | No robots.txt or sitemap                                                          | Per-build robots.txt; API-driven sitemap script                                         |
| P1       | SEO          | No structured data                                                                | Organization, WebSite, BreadcrumbList, ItemList, Product (Offer gated off)              |
| P2       | SEO          | Filtered and paged listings, search and soft 404s                                 | `noindex, follow` rules                                                                 |
| P2       | Performance  | Main chunk over 500 kB                                                            | Analysed; two splits measured and rejected (see performance audit)                      |
| P2       | Content      | "diamond", "18k gold" and "Preview storefront" copy                               | Flagged for owner; not reused in SEO                                                    |
| P3       | Contract     | Cart and quote lines lack product display data                                    | Nothing invented in 20B; resolved afterwards (`FINAL_COMMERCE_INTEGRATION_HANDOVER.md`) |

## Constraints honoured

- No visual change: no CSS, layout, typography or component markup changed except `<head>`
  metadata. No change to the opening animation, the hero (checksums verified) or Place Order
  (still disabled).
- No new framework or dependency. No hardcoded domain. No fabricated product URLs or claims.
- Synthetic data only. Isolated ports (4791, 4811–4813, 4821–4824, plus the live harness's own
  free ports). Scratch builds in a temporary directory.
