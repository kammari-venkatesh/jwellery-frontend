# Storefront production readiness (Phase 20B)

**Verdict: NOT production-ready.** The storefront code is ready for review. A launch still depends
on the business and infrastructure items below. This document does not mark any phase approved.

## Done in the client (Phase 20B)

- Indexing is off unless explicitly enabled per environment. Preview builds cannot be indexed.
- Security headers, no public source maps, no demo data in the build, 0 npm audit vulnerabilities.
- Per-route static SEO heads, robots.txt, sitemap generator, conservative structured data.
- Shared-device privacy fix (recently viewed).
- Performance neutral against Phase 19C. Hero and opening animation untouched.

## Blocking owner decisions

| #   | Item                                                                                                      | Why it blocks                                                       |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| B1  | Approved production domain → `VITE_SITE_ORIGIN`                                                           | No canonicals, OG URLs or sitemap without it                        |
| B2  | Set `VITE_ALLOW_INDEXING=true` on **Production only**                                                     | Otherwise the site stays noindex                                    |
| B3  | Remove or replace "Preview storefront — illustrative catalogue." (footer) and "Preview only" (newsletter) | Misleading on a live site                                           |
| B4  | Verify or remove "diamond settings" / "18k gold diamond" in listing intros and alt text                   | Unverified material claims                                          |
| B5  | Approve shipping, returns and payment policies                                                            | Those pages stay `noindex` until approved                           |
| B6  | Commerce activation: payments, COD, shipping, tax, cancellations, refunds                                 | Place Order remains disabled, so Offers stay out of structured data |
| B7  | Brand assets: logo for Organization JSON-LD, dedicated 1200×630 social image                              | The current OG image is the hero poster                             |

## Blocking infrastructure items

| #   | Item                                                                                                                                         | Owner              |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| I1  | API origin. If not same-origin `/api`, add it to CSP `connect-src`                                                                           | Owner + Codex      |
| I2  | Run `generate-sitemap.mjs` in the deploy pipeline against the production API                                                                 | Owner / DevOps     |
| I3  | Catalogue over 2,400 products needs a backend sitemap feed                                                                                   | Codex              |
| I4  | Per-product social previews and true 404 status need edge middleware or an OG endpoint                                                       | Owner decision     |
| I5  | Verify on the first Vercel preview: `cleanUrls` serves `<route>.html`; CSP has no violations; preview `X-Robots-Tag` is present              | Owner / DevOps     |
| I6  | ~~Product identity contract (cart, quote and wishlist display data)~~ Resolved after Phase 20B: see `FINAL_COMMERCE_INTEGRATION_HANDOVER.md` | Codex              |
| I7  | Error monitoring (optionally with hidden source maps) and real-user Web Vitals                                                               | Owner decision     |
| I8  | Phase 20A.1 backend performance stabilization (20,000-product query timeouts)                                                                | Codex, in progress |
