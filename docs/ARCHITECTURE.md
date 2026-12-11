# Architecture

_Last updated: Phase 00 closure (2026-12-10). Describes the code as it exists, plus clearly marked plans._

**Approved deviations from the original brief:** API port 5001 (configurable `PORT`); the existing `Jwellery/` directory as the root instead of `jewellery-platform/`; planned directories created only when needed. See DECISIONS.md ADR-006, 014 and 015.

## 1. Monorepo

Two independent npm projects, `frontend/` and `backend/`, each with its own `package.json`, lockfile, `node_modules`, ESLint and Prettier config (ADR-022). `frontend/` is an npm-workspaces project (`shared`, `client`, `admin`). The backend depends on `frontend/shared` through a `file:` link. Node 24 LTS.

```text
Jwellery/  (repository root: only frontend/, backend/, .github/, .gitignore, README.md)
├── frontend/                    jewellery-frontend — workspaces root, Playwright, frontend docs
│   ├── client/                  @jewellery/client  — customer storefront (Vite + React)
│   │   ├── public/              favicon
│   │   └── src/
│   │       ├── app/router.js            createBrowserRouter(routes)
│   │       ├── routes/routes.jsx        route table (shared with tests via createMemoryRouter)
│   │       ├── layouts/                 StorefrontLayout (announcement + sticky header + <main>), RootLayout (internal routes)
│   │       ├── pages/                   HomePage (hero placeholder), PreviewPage (temporary destinations), NotFoundPage, DesignSystemPage
│   │       ├── components/feedback/     ErrorBoundary, ErrorFallback, RouteErrorPage
│   │       ├── config/                  env.js (VITE_*), brand.js (AYRA — Artificial Jewellery), navigation.js (menus, announcements, utilities)
│   │       ├── services/                apiClient.js, systemService.js
│   │       ├── hooks/                   useMediaQuery, useFocusTrap, useScrollLock, useStickyHeader
│   │       ├── styles/                  index.css, base.css, typography.css, layout.css
│   │       └── tests/                   Vitest + React Testing Library
│   └── admin/                   @jewellery/admin   — same shape, independent routes and components
├── backend/                 @jewellery/server  — Express API (live DB tests: src/tests/live, opt-in)
│   └── src/
│       ├── app.js                   createApp({ config, logger, readinessCheck }) — no listen()
│       ├── server.js                env → logger → database → app.listen → shutdown hooks
│       ├── config/env.js            Zod validation → frozen camelCase config
│       ├── config/database.js       Mongoose connection lifecycle + ping-based health
│       ├── controllers/             health.controller.js
│       ├── routes/v1/               index.js (v1 router), health.routes.js
│       ├── middlewares/             requestId, requestLogger, cors, rateLimiter, notFound, errorHandler
│       ├── utils/                   ApiError, response, logger, redact, gracefulShutdown
│       ├── constants/               SERVICE_NAME
│       └── tests/                   Vitest + Supertest
├── frontend/shared/             @jewellery/shared  — no runtime dependencies
│   ├── styles/                  tokens.css, fonts.css, reset.css, accessibility.css
│   ├── fonts/                   Marcellus + Inter WOFF2 subsets and OFL licences
│   ├── constants/               API paths, error codes, brand colours/fonts, breakpoints
│   ├── api/                     createApiClient (fetch wrapper implementing the API contract)
│   └── tests/
├── frontend/tests/e2e/          Playwright smoke tests (also starts the backend)
├── frontend/docs/               requirements, roadmap, architecture, design system, guidelines, decisions
├── backend/docs/                API contracts, database design, security, deployment
└── .github/workflows/ci.yml
```

Directories from the original plan that would be empty today (`features/`, `store/`, `utils/`, `assets/images|icons|videos`, server `models/`, `services/`, `repositories/`, `validators/`, `jobs/`) are **created when their first file arrives**, following §5 below. This avoids placeholder files.

## 2. Application responsibilities

| App      | Owns                                                                     | Must not                                                                       |
| -------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `client` | Customer UI, routing, SEO metadata, client-side state                    | Contain admin routes or components; hold secrets; compute authoritative prices |
| `admin`  | Back-office UI (catalogue, orders, inventory, content)                   | Share a component tree or route table with `client`                            |
| `server` | Business rules, pricing, inventory, payments, persistence, authorization | Render UI; trust client-computed totals                                        |
| `shared` | Design tokens, fonts, framework-agnostic constants and the API client    | Depend on React, Express or Mongoose; contain business logic                   |

The frontends duplicate a few tiny feedback components (ErrorBoundary, ErrorFallback, NotFound) on purpose, so either app can change or deploy without touching the other. React UI components will **not** be moved into `shared` unless both apps need the same component with the same design. Record that decision in DECISIONS.md if it happens.

## 3. Workspace dependencies

```text
client ──► @jewellery/shared (styles, constants, api)
admin  ──► @jewellery/shared (styles, constants, api)
server ──► its own src/constants (no frontend dependency, ADR-029)
```

`shared` is consumed as source (ES modules + CSS) and has no build step. Vite bundles and fingerprints the fonts it references.

### Client-only runtime dependency: GSAP (opening experience)

`gsap` is a `client` dependency used solely by `src/components/intro/` (ADR-039). It is never
imported by the main bundle: `OpeningExperience` (main) lazy-loads `OpeningOverlay` (chunk with
GSAP) only when the first-visit opening plays.

```text
HomePage
└─ OpeningExperience (provider: decision, phase, OpeningContext {active, played})
   ├─ children … CinematicHero (reads OpeningContext: held / no veil / media present at handover)
   └─ Suspense ─ fallback: OpeningCover (static ivory)
                └─ lazy OpeningOverlay ─ useOpeningTimeline (gsap.context + one timeline)
                   ├─ IntroImageSequence (7 slots, fallback chain)
                   ├─ IntroBrandReveal (per-character wordmark)
                   └─ RollingCounter + progress bar + Skip intro
```

## 4. Runtime communication

```text
Browser (5173 / 5174) ──/api/v1/*──► Vite dev proxy ──► Express API (5001) ──► MongoDB
```

- The frontends always call a **relative** base URL (`VITE_API_BASE_URL=/api/v1`), so cookies stay first-party and CORS is not needed in the standard deployment.
- **Development:** Vite proxies `/api` to `API_PROXY_TARGET` (default `http://localhost:5001`).
- **Production (planned):** a reverse proxy or CDN routes `/api/*` on each frontend's domain to the API. If the frontends and API are on different origins instead, set `VITE_API_BASE_URL` to the absolute API URL and keep `CLIENT_ORIGIN`/`ADMIN_ORIGIN` exact. See DEPLOYMENT_PLAN.md.

### Request pipeline (backend/src/app.js)

`requestId` → `pino-http` request log → `helmet` → `cors` (allow-list) → `express.json` (size-limited) → `/api/v1` router [`/health`, `/ready` → rate limiter → future resources] → `notFound` → `errorHandler`.

### Health model

- `GET /api/v1/health`: liveness. Never touches dependencies.
- `GET /api/v1/ready`: readiness. `200` only if MongoDB is connected **and** answers `ping` within 2 s, otherwise `503`. A throwing check counts as down.

### Start-up and shutdown

- Invalid environment: the process exits with code 1.
- No `MONGODB_URI` (development/test only): the API runs, readiness reports 503.
- Initial connection failure: production exits (the orchestrator restarts it); development keeps running with readiness 503.
- `SIGTERM`/`SIGINT`: stop accepting connections, finish in-flight requests, disconnect Mongoose, exit 0. A forced exit with code 1 follows after `SHUTDOWN_TIMEOUT_MS`.

## 5. Planned structure for later phases

**Frontend feature modules** (Phase 02+):

```text
frontend/client/src/features/<feature>/
  components/   feature-only components (+ .module.css, .test.jsx)
  hooks/
  services/     API calls for the feature
  index.js      public surface of the feature
```

**Design-system layer (Phase 01, implemented):**

```text
frontend/client/src/
  components/
    layout/     Container, Section, Stack, Inline, Grid, EditorialGrid, Divider, AspectRatio
    ui/         Button, IconButton, Icon (Lucide)
    forms/      FormField, TextInput, PasswordInput, Textarea, Select, SearchInput, Checkbox, RadioGroup
    commerce/   ProductCard, ProductImage, ProductPrice, …, CategoryCard, CollectionCard
    overlays/   Modal, Drawer, Dialog, Accordion, Tooltip, Popover, layerStack.js
    feedback/   InlineLoader, States (Skeleton, Alert, EmptyState, …), Toast
    motion/     MotionProvider, useInView, usePresence, RevealText, RevealImage, FadeIn, StaggerGroup, EditorialParallax, AnimatedPresence, PageTransition
    media/      VideoSurface, VideoFrame
  hooks/        useMediaQuery, useFocusTrap, useScrollLock
  data/mock/    labelled mock catalogue + illustrative SVG line art (design system only)
  utils/        formatPrice
  pages/DesignSystemPage/   internal reference (lazy, dev-only unless VITE_ENABLE_DESIGN_SYSTEM=true)
```

**Storefront navigation (Phase 02, implemented):**

```text
frontend/client/src/
  layouts/StorefrontLayout/      skip link · sentinel · AnnouncementBar · SiteHeader · <main><Outlet/>
  components/navigation/
    AnnouncementBar/             static or rotating (pause control), config-driven
    BrandWordmark/               Marcellus wordmark, home link, from config/brand.js
    SiteHeader/                  desktop rows + mobile row (CSS-switched at 1024px), owns search/drawer state
    HeaderActions/               SearchTrigger, MenuTrigger, UtilityLinks (account, wishlist, bag)
    DesktopNavigation/           disclosure buttons, hover intent, Escape/outside/focus-out, scrim
    MegaMenu/                    editorial panel (usePresence; mounted only while open)
    SearchOverlay/               top-sheet OverlayLayer + searchCatalogue.js (local mock search)
    MobileNavigation/            Drawer with expandable groups, utilities, featured collection
  config/brand.js · config/navigation.js   all navigation content (temporary, illustrative)
  hooks/useStickyHeader.js       one IntersectionObserver on the sentinel → `compact`
  assets/editorial/              original illustrative artwork for menus
```

**Homepage hero (Phase 03, implemented):**

```text
frontend/client/src/
  config/heroCampaign.js        campaign copy, media (poster, video: null), focal points, scrim, HERO_PORTRAIT_QUERY,
                                heroVideoSources() (DEV-only ?hero-media=test|broken|none switch, stripped from production)
  components/homepage/hero/
    CinematicHero/              composition: section, entrance state, playback state
    HeroVideo/                  <picture> poster (one file per composition) + muted inline <video>; EditorialParallax
    HeroContent/                eyebrow, the page H1 (authored lines), supporting line, CTA (Button `to` → router Link)
    HeroVideoControls/          play/pause (IconButton), rendered only when a playable video exists
    BrandIntroduction/          first-visit veil (aria-hidden, pointer-events none, removed after it ends)
    hero.module.css             all hero styles and the entrance timeline
  components/media/useVideoPlayback.js   shared playback state machine (VideoSurface and the hero)
  hooks/useHeroPlayback.js      hero rules: portrait sources, 35% visibility threshold, session-persistent manual pause
  hooks/useHeroEntrance.js      'intro' | 'enter' | 'none', decided once at mount; completion from animationend
  utils/sessionFlag.js          safe sessionStorage flags
  assets/images/hero-{desktop,mobile}-poster.webp   original illustrative posters (13 KB / 8 KB)
frontend/tests/fixtures/media/hero-test-{desktop,mobile}.webm   SYNTHETIC test clips (Playwright only, never bundled)
```

**Playback lifecycle:**

1. At mount, one source set is chosen for the composition, so both sets are never downloaded. Remounting is the only way to switch sets.
2. With no sources, there is no `<video>` element and no control: the poster alone.
3. With sources, the video autoplays muted, inline and looping, unless reduced motion is on or the viewer has paused it this session.
4. The video fades in over the poster only once frames play.
5. If autoplay is refused, the video stays paused on the poster with a Play control.
6. If the last `<source>` errors, the video is hidden, the control is removed and the poster stays.
7. Playback pauses when less than 35% of the hero is visible, or when the tab is hidden. It resumes only if the pause was the system's, not the viewer's.
8. The observer and the `visibilitychange` listener are removed on unmount.

Routes: the storefront routes (`/`, catalogue discovery `/shop`, `/shop/:category`, `/shop/:category/:subcategory`, `/new-arrivals`, `/bestsellers`, `/collections`, `/collections/:slug`, `/occasions/:slug`, `/gifting`, `/gifting/:slug`, `/search`, preview destinations, `*`) render inside `StorefrontLayout` wrapped by `WishlistProvider` (`state/WishlistContext.jsx` + `state/wishlistStore.js`), exposing `data-header-compact` / `--sticky-offset` to sticky listing toolbars (`ListingToolbar`); `/design-system` keeps the bare `RootLayout`. Pure catalogue logic lives under `services/catalogue/`, discovery route state in `hooks/useCatalogueDiscovery.js`, UI modules under `components/catalogue/`, and full Phase 09 design details in [CATALOGUE_ARCHITECTURE.md](file:///Users/venkatesh/Jwellery/frontend/docs/CATALOGUE_ARCHITECTURE.md).

Features import primitives from these folders and never redefine tokens. Shared tokens stay in `frontend/shared/styles/tokens.css`.

**Server layering** (Phase 14+):

```text
routes/v1/<resource>.routes.js   → URL + middleware composition only
validators/<resource>.schema.js  → Zod request schemas
controllers/<resource>.controller.js → HTTP in/out, no business logic
services/<resource>.service.js   → business rules, transactions
repositories/<resource>.repository.js → Mongoose queries
models/<Resource>.model.js       → schemas and indexes
jobs/                            → scheduled work (reservation expiry, reconciliation)
```

### Product detail and shared storefront state (Phase 10, implemented)

```text
frontend/client/src/
  pages/ProductDetailPage/      lazy route chunk (`/products/:slug`) + main-bundle skeleton
  components/product/           breadcrumbs, gallery, thumbnails, viewer, information, price,
                                metal swatches, size selector, size guide, purchase actions,
                                accordions, mobile purchase bar, related, recently viewed, not found
  services/product/             slug lookup, variant resolution, related selection, recently viewed
  data/mock/productDetails.js   demonstration options/variants/gallery roles (extends catalogue.js)
  state/bagStore.js, BagContext.jsx   shared bag (localStorage ayra:bag:v2), provider in StorefrontLayout
  state/BagDrawerProvider.jsx         one lazy bag drawer for the storefront (Phase 11)
  services/bag/                       bag resolution against the catalogue (Phase 11)
  pages/BagPage, pages/WishlistPage   lazy /bag and /wishlist (Phase 11)
  pages/CheckoutPage, pages/account   lazy /checkout, account area and auth screens (Phase 12)
  pages/content, config/supportingPages.js  lazy supporting pages (Phase 13)
  services/checkout, services/account validation, field definitions, order contract, not-connected auth boundary
  hooks/useProductSelection.js, useStickyColumn.js
```

Route-level splitting: the product page is the first storefront route loaded with React Router
`lazy`; listing routes stay synchronous by Phase 09 design (split measured and deferred, see
PRODUCT_DETAIL_ARCHITECTURE.md §2).

In-app navigation: ProductCard title links are router links (real `<a href>`, client-side on a
plain click) and `StorefrontLayout` mounts React Router `ScrollRestoration` (top on PUSH, restored
on back/forward; URL-state updates opt out with `preventScrollReset`). See
PRODUCT_DETAIL_ARCHITECTURE.md §1.

## 6. Database architecture

MongoDB through Mongoose. One database per environment (`jewellery_dev`, `jewellery_test`, `jewellery_prod`), each selected by `MONGODB_URI`. Global Mongoose settings: `strictQuery` and `sanitizeFilter`. `autoIndex` is off in production, where indexes are created deliberately. The collection plan is in DATABASE_DESIGN.md. Phase 00 had no schemas; Phase 14 (backend, Codex, READY_FOR_REVIEW) adds Category, Collection, Product, ProductVariant and Inventory models with explicit index migration — see `backend/docs/DATABASE_ARCHITECTURE.md`. Customer, address, cart, wishlist and order schemas are still provisional.

### Frontend ↔ backend contract handover (2026-12-11)

- [AUTHENTICATION_FRONTEND_CONTRACT.md](AUTHENTICATION_FRONTEND_CONTRACT.md): what the storefront
  implements, recommends and still needs decided for Phase 15 auth, profile, addresses and guest
  bag/wishlist merge.
- [FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md](FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md):
  feature-by-feature mapping of the frontend structures to the Phase 14 backend drafts
  (IDs, money, pagination, errors, addresses, checkout).
- Frontend adapters own the mapping (e.g. `pricePaise → price`, filter query names); storefront
  URLs and Web Storage keys stay unchanged until a decision says otherwise.

## 7. Future integration boundaries

Every third-party integration goes behind a server-side service module with its own config validation. The frontends never call providers with secrets.

| Integration    | Boundary (planned)                                     | Notes                                                                          |
| -------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Razorpay       | `services/payments/` + `POST /api/v1/payments/webhook` | Orders created server-side; signature-verified webhooks; idempotent processing |
| Cloudinary     | `services/media/`                                      | Signed uploads from admin only; delivery URLs stored on products               |
| Shipping       | `services/shipping/` adapter per provider              | Rates, AWB, tracking webhooks                                                  |
| Email          | `services/notifications/email`                         | Queue-backed; templates server-side                                            |
| WhatsApp       | `services/notifications/whatsapp`                      | Customer-initiated assistance link first; API messaging only with opt-in       |
| Auth           | `middlewares/authenticate`, `authorize(role)`          | HTTP-only cookies; see SECURITY_GUIDELINES.md                                  |
| TanStack Query | wraps `services/*` in the frontends                    | Server state, caching, retries                                                 |
| Redux Toolkit  | only if client state becomes complex                   | Not added by default                                                           |
| Motion / GSAP  | per-component                                          | Motion for UI transitions; GSAP only for editorial sequences                   |

## 8. Local process model

| Command                       | Starts                                                                | Stops                                                                                                                         |
| ----------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev` (backend)       | API (`node --watch`)                                                  | Ctrl+C / `SIGINT`: the API shuts down gracefully                                                                              |
| `npm run dev` (frontend)      | `concurrently` → client Vite, admin Vite                              | Ctrl+C / `SIGINT` to npm: both exit. If one fails to start (e.g. port taken), `--kill-others-on-fail` stops only its siblings |
| `npm run test:e2e` (frontend) | Playwright `webServer` → its own API (`../backend`), client and admin | Playwright stops only the processes it started. Taken port = clear failure (`PW_REUSE_SERVERS=1` opts into reuse)             |
| `npm run test:db` (backend)   | nothing (uses an existing local MongoDB via `MONGODB_TEST_URI`)       | n/a                                                                                                                           |

Vite 8 also takes a per-project command lock: while any Vite dev server for this project runs (for example another session's servers on other ports), Playwright cannot start its own client/admin servers (`Found another Vite dev process for this project`). Reuse the running servers with `PW_REUSE_SERVERS=1` and the matching `E2E_*_PORT` values instead of stopping them.

Port conflicts produce explicit errors: Vite `strictPort` (`Port 5173 is already in use`), API (`Port 5001 is already in use by another process…`), Playwright (`… is already used`).

## 9. Deployment considerations

The frontends build to static assets (`frontend/client/dist`, `frontend/admin/dist`) and deploy independently. The API is a stateless Node process behind a reverse proxy (`TRUST_PROXY` set to the hop count). The rate limiter uses an in-memory store today, so it needs a shared store (Redis) before running more than one instance. Details: DEPLOYMENT_PLAN.md.
