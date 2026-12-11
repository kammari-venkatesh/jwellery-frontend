# Storefront security & privacy audit (Phase 20B)

Scope: `frontend/client` source and its production build. `backend/` and `frontend/admin/` were
not modified. Status: **READY_FOR_REVIEW**.

Severity: High = exploitable or data exposure in production; Medium = defence-in-depth gap or
information disclosure; Low = hygiene.

## Findings and resolutions

| #   | Severity | Finding                                                                                                                                                                                                                                  | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SF1 | Medium   | **Public source maps.** The production build shipped `index-*.js.map` (2.39 MB) with the full original source.                                                                                                                           | **Fixed.** `build.sourcemap` is `false` by default. `VITE_BUILD_SOURCEMAP=hidden` emits maps for private error-tracker upload only. The final build has 0 `.map` files.                                                                                                                                                                                                                                                                                                                      |
| SF2 | Medium   | **No security headers.** `client/vercel.json` had rewrites only.                                                                                                                                                                         | **Fixed** (client config only; root `frontend/vercel.json` untouched): CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Permissions-Policy` (camera, microphone, geolocation, payment, usb off), `Cross-Origin-Opener-Policy: same-origin`, `immutable` caching for hashed `/assets/*`, and `no-store` + `X-Robots-Tag: noindex, nofollow` for `/account`, `/bag`, `/wishlist`, `/checkout`. |
| SF3 | Medium   | **Shared-device leak: recently viewed history.** `ayra:recently-viewed:v1` (sessionStorage, product ids) survived sign-out and account switches in the same tab, so the next person could see what the previous customer browsed.        | **Fixed.** `AuthProvider` clears it when a signed-in customer signs out, expires or is replaced by another account. A guest's own browsing survives their own sign-in (unchanged Phase 19 behaviour). Covered by a unit test, which fails with the fix removed (mutation-checked).                                                                                                                                                                                                           |
| SF4 | Low      | **Demo data in production.** The four demo product photographs (`product-celeste-necklace-worn`, `product-lumiere-earrings-worn`, `product-onda-hoops`, `product-verona-rings`) were emitted, and the mock catalogue module was bundled. | **Fixed.** Production builds resolve `src/data/mock/catalogue.js` to an empty frozen stub (`excludeMockCatalogue`). The build has 0 `product-*` images and no mock product names. The design-system build (`VITE_ENABLE_DESIGN_SYSTEM=true`) keeps the fixtures.                                                                                                                                                                                                                             |
| SF5 | Low      | **Indexable preview risk.** A blanket `noindex` in `index.html` was the only protection, and there was no robots.txt.                                                                                                                    | **Fixed.** Indexing requires `VITE_SITE_ORIGIN` + `VITE_ALLOW_INDEXING=true`. Otherwise robots.txt is `Disallow: /` and the page keeps `noindex, nofollow` (see TECHNICAL_SEO_ARCHITECTURE §2).                                                                                                                                                                                                                                                                                              |
| SF6 | Low      | **Canonical from `window.location.origin`.** On preview or staging hosts, product canonicals pointed at that host.                                                                                                                       | **Fixed.** Canonicals come only from the configured origin. With no origin, there is no canonical.                                                                                                                                                                                                                                                                                                                                                                                           |
| SF7 | Low      | **JSON-LD injection.** This is the only `dangerouslySetInnerHTML` in the app (new in this phase).                                                                                                                                        | Mitigated: `<`, `>` and `&` are escaped, and a unit test injects `</script><script>` through a product name.                                                                                                                                                                                                                                                                                                                                                                                 |
| SF8 | Info     | Production strings: "Preview storefront — illustrative catalogue." (footer), "Preview only" (newsletter), `name@example.com` placeholders, and a `sandbox` flag that labels backend test orders.                                         | Placeholders and the test-order label are correct behaviour. The preview copy is an **owner content decision** before launch.                                                                                                                                                                                                                                                                                                                                                                |

## Verified as already safe (no change)

- **Tokens:** session cookies are HttpOnly and set by the API. `httpClient` uses
  `credentials: 'same-origin'`, `cache: 'no-store'`, and never reads, stores or sends a token by
  script. No auth token is held in Web Storage.
- **Browser storage inventory:**

  | Key                           | Store          | Content                                        |
  | ----------------------------- | -------------- | ---------------------------------------------- |
  | `ayra:bag:v2`                 | localStorage   | guest bag: product and variant ids, quantities |
  | `ayra:wishlist:v2`            | localStorage   | guest wishlist ids                             |
  | `ayra:product-refs:v1`        | localStorage   | public product refs, LRU-capped                |
  | `ayra:recently-viewed:v1`     | sessionStorage | product ids (now cleared per SF3)              |
  | guest-merge pending operation | sessionStorage | —                                              |
  | session flags                 | sessionStorage | —                                              |

  There are no addresses, order details, emails or prices taken as authoritative. A signed-in
  customer's bag and wishlist live on the server (Phase 19C). The `sessionStorage` reads in the bag
  and wishlist contexts only migrate the legacy Phase 09/10 keys once.

- **Cross-tab:** the auth BroadcastChannel carries only `"changed"`; other tabs re-check the API.
  Storage events only update guest data.
- **Open redirects:** `safeReturnPath` accepts same-origin relative paths only.
- **Reset and verification tokens:** read once, then removed from the address bar (Phase 19A). The new
  `Referrer-Policy` also stops full URLs being sent to other origins.
- **Error disclosure:** route and UI error screens show generic copy. Stack details go to
  `console.error` only.
- **Dependencies:** `npm audit` reports 0 vulnerabilities (production and full).
- **Checkout:** quotes come from the server (`no-store`). Catalogue cache prices are never shown as
  confirmed checkout prices. Place Order stays disabled.

## CSP notes for deployment

`connect-src 'self'` assumes the API is served under the same origin (`/api/*`, as the existing
rewrite excludes `api/`). **If the production API is on another origin, add it to `connect-src`
before deploying, or every API call is blocked.** `media-src` allows `https://res.cloudinary.com` for
the protected hero film. `img-src` allows any `https:` source because catalogue media URLs come
from the API's media host. Tighten it to that host once it is final. `style-src 'unsafe-inline'`
is needed for React inline style attributes (no script-inline is allowed). The CSP was written
against the code's known origins but **has not been exercised on a Vercel deployment**. Verify it on
the first preview deployment (browser console shows violations).

## Not in scope or not changed

Backend authorization, rate limits and cookies (Codex), the admin app (Antigravity), and
real payment or order flows (blocked by owner).
