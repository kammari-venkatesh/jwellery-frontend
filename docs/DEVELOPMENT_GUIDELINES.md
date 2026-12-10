# Development Guidelines

## 1. Toolchain

Node 24 LTS (`.nvmrc`), npm 11. `frontend/` and `backend/` are separate npm projects with their own lockfiles (ADR-022): run `npm install` in each. In `frontend/`, add a dependency to one app with `npm install <pkg> -w @jewellery/client`; in `backend/`, plain `npm install <pkg>`. Any new runtime dependency needs a reason in the PR (and a DECISIONS.md entry if it shapes the architecture).

Forbidden: Tailwind, Bootstrap, Material UI, shadcn/ui, Chakra, Next.js, PostgreSQL/MySQL, TypeScript (without approval), and website templates.

## 2. Naming

| Thing                           | Convention                                                         | Example                                                          |
| ------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| React component file and folder | PascalCase                                                         | `ProductCard/ProductCard.jsx`                                    |
| Component CSS Module            | `<Component>.module.css`                                           | `ProductCard.module.css`                                         |
| Component barrel                | `index.js` re-exporting the default                                | `export { default } from './ProductCard.jsx'`                    |
| Hooks                           | `useCamelCase.js`                                                  | `useBackendStatus.js`                                            |
| Other JS modules                | camelCase                                                          | `apiClient.js`, `systemService.js`                               |
| Server layers                   | `<resource>.<layer>.js`                                            | `health.controller.js`, `health.routes.js`, `product.service.js` |
| Mongoose models                 | `PascalCase.model.js`                                              | `Product.model.js`                                               |
| Tests                           | `<subject>.test.js(x)`, API tests `*.api.test.js`, e2e `*.spec.js` | `health.api.test.js`                                             |
| CSS Module classes              | camelCase                                                          | `.swatchChip` → `styles.swatchChip`                              |
| Constants                       | UPPER_SNAKE_CASE                                                   | `ERROR_CODES`                                                    |

## 3. JavaScript and React

- ES modules everywhere (`"type": "module"`). Include the file extension in relative imports of non-component modules (`./env.js`).
- **Import order** (enforced by review, see DECISIONS.md ADR-009), with groups separated by a blank line:
  1. Node built-ins (`node:fs`)
  2. External packages, including `@jewellery/shared`
  3. Internal absolute or parent imports (`../services/...`)
  4. Sibling imports (`./...`)
  5. Styles last (`import styles from './X.module.css'`)
- Use functional components and hooks. The class form is reserved for error boundaries.
- Keep components small: split when a file exceeds about 200 lines or mixes data fetching with presentation. Data access lives in `services/`, stateful logic in `hooks/`, and presentation in components.
- No business rules in the UI (pricing, stock and eligibility come from the API).
- Use `useMemo`/`useCallback` only for a measured problem or a referential-identity requirement.
- No circular imports. Features import from `components/`, `hooks/` and `services/`, never from another feature's internals (use its `index.js`).
- Path aliases: none yet. Add an alias only once relative paths go deeper than `../../..` in many places.
- Async code uses `async`/`await` with explicit error handling at the boundary. Every effect that fetches must abort on unmount (`AbortController`).

## 4. CSS

1. Use **tokens for every design value** (colour, spacing, type, radius, z-index, duration). Add a token before inventing a value.
2. Global CSS is limited to `frontend/shared/styles/*` and `<app>/src/styles/*`. Everything else is a **CSS Module colocated** with its component.
3. **Mobile-first**: base styles for small screens, then `@media (min-width: …)` steps at the reference breakpoints, only where needed.
4. Use Grid and Flexbox for layout. Use `clamp()` for fluid type and spacing. No fixed widths that can overflow: prefer `min(100%, …)`.
5. **Logical properties** (`margin-inline`, `padding-block`, `inset-inline-start`, `inline-size`).
6. Selectors stay flat: at most one level of nesting or combination. No IDs for styling, and no element selectors inside modules except scoped ones (`.statusRow dt`).
7. Avoid `!important` (the only allowed use is the reduced-motion override in `accessibility.css`). Use z-index from `--z-*` only.
8. Avoid inline `style={}`, except for truly dynamic values (e.g. a measured height). Even then, set a custom property (`style={{ '--progress': x }}`) and style it in the module.
9. Never hide horizontal overflow globally to mask layout bugs. Fix the overflowing element.
10. Every interactive element keeps a visible `:focus-visible` style. Motion uses the duration and easing tokens, which reduced motion zeroes.
11. Marcellus never gets a weight above 400. Prices and ₹ are always set in Inter, formatted with `formatPrice(paise)`.
12. **Motion:** animate only `transform`, `opacity` and `clip-path`, with duration and easing tokens. Reveals use the motion primitives (they play once and respect reduced motion). Never hard-code a duration in JS: read completion from `transitionend` (see `usePresence`).
13. **Cascade order:** a `@media` or `@container` override with the same specificity must come **after** the base rule in the file.
14. **Icons:** always `<Icon icon={…} />` (stroke 1.25, decorative by default). An icon-only control is an `IconButton` with a `label`.
15. **Overlays:** use `Modal`, `Drawer` or `Dialog`; never hand-roll focus traps, `inert` or scroll locks.
16. New components get a `/design-system` section (usage + accessibility notes) and RTL tests.

## 5. Backend

- `app.js` builds the app (no `listen`). `server.js` wires the real dependencies. Inject dependencies (config, logger, checks, repositories) into factories so tests run without real infrastructure.
- Controllers stay thin: validate, then call the service, then send `sendSuccess`. Throw `ApiError` for expected failures. Express 5 forwards async errors to the error handler automatically.
- Never send a response shape by hand. Use `sendSuccess` or throw, so the envelope stays consistent.
- Validate all external input with Zod at the route boundary. Config is read only via `config` and never through `process.env` outside `config/env.js`.
- Log with `req.log` (request-scoped) or the injected logger, never `console.log`. Don't log secrets or PII.
- Money in paise as integers. Prices are calculated only in the pricing service.

## 6. Error handling

- **UI:** the route `errorElement` handles route errors. The root `ErrorBoundary` handles everything else. User-facing messages are calm and generic, and details go to `console.error` (later monitoring).
- **API:** a single error handler maps errors to the standard envelope. Unexpected errors are logged with their stack and returned as `INTERNAL_ERROR`.

## 7. Comments, TODOs and lint

- Comment _why_, not _what_.
- A `TODO` must name the phase or issue that resolves it (`TODO(phase-15): …`). Unexplained TODOs are rejected.
- Don't disable lint rules inline to make checks pass. Fix the code, or change the shared config with a justification.

## 8. Git workflow

- Branch per phase or feature: `feat/phase-NN-<slug>`, `fix/<slug>`.
- Conventional commit subjects (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`).
- Before pushing, in each project you changed: `npm run lint && npm run format:check && npm run test` (plus `npm run build` in `frontend/`), and `npm run test:e2e` in `frontend/` for UI changes.
- No force-pushes to shared branches. No pushes, merges or deploys without approval during the phased build.
- Every phase updates PHASE_TRACKER.md and CHANGELOG.md in the same branch.

## 9. Process management (mandatory)

Background: a manual clean-up during Phase 00 used `pkill -f`, which can stop unrelated servers. See the incident in DECISIONS.md ADR-018.

1. **Never** terminate processes by name or pattern (`pkill`, `killall`, `pkill -f vite`, `kill $(pgrep …)`, `lsof -t -i:PORT | xargs kill`). Another project's server may match.
2. Record the PID of anything you start in the background (`cmd & PID=$!`) or keep the child-process handle. Stop **only that PID**: `kill -INT $PID` (or `-TERM`), and use `-KILL` only if it doesn't exit.
3. To stop `npm run dev`, press Ctrl+C or send `SIGINT`/`SIGTERM` to the npm process. `concurrently` forwards it to its own three children, and the API shuts down gracefully.
4. Let Playwright own its servers. Don't start or kill dev servers for e2e runs. If your own dev servers occupy the default ports, run Playwright on other ports (`E2E_CLIENT_PORT=5273 E2E_ADMIN_PORT=5274 E2E_API_PORT=5201 npm run test:e2e`). To deliberately reuse servers you already run, set `PW_REUSE_SERVERS=1`. Dev servers started before a dependency reinstall or a folder move can serve stale or broken modules, so restart your own servers before trusting them.
5. A taken port is an error to investigate, not a process to kill. Find the owner (`lsof -nP -iTCP:5173 -sTCP:LISTEN`) and stop it only if you started it. Otherwise change `PORT` / `API_PROXY_TARGET`.
