# Storefront Authentication Integration — Architecture (Phase 19A)

Client-owned. Describes how the storefront (`frontend/client`) uses the Phase 15 customer
authentication API. Backend behaviour is described only as far as the client depends on it; the
backend's own documents remain authoritative.

## 1. Modules

| Module                                              | Responsibility                                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `client/src/services/http/httpClient.js`            | Client-local HTTP client (GET/POST/PATCH/DELETE), envelope, timeout, abort, error normalisation, GET-only retry, field-error mapping |
| `client/src/services/http/errorMessages.js`         | Customer-facing copy per error code; never shows raw server text                                                                     |
| `client/src/services/account/authService.js`        | `authApi`: the ten implemented endpoints, explicit request bodies                                                                    |
| `client/src/services/account/returnPath.js`         | `safeReturnPath` / `signInPath`: open-redirect protection                                                                            |
| `client/src/services/account/linkToken.js`          | Reads a link token from `#token=` (or `?token=`), returns the cleaned path                                                           |
| `client/src/state/authStore.js` + `AuthContext.jsx` | The single `AuthProvider` and `useAuth()`                                                                                            |
| `client/src/pages/account/AuthPages.jsx`            | Sign in, register (+ verification required), verify email, forgot and reset password                                                 |
| `client/src/pages/account/AccountLayout.jsx`        | Route guard for `/account/*`, account navigation, Sign Out                                                                           |
| `client/src/pages/account/AccountSections.jsx`      | Overview, Profile (`PATCH /me`), honest Addresses and Orders states                                                                  |
| `client/src/components/account/FormMessage.jsx`     | Result message built on the existing notice and error-summary styles                                                                 |

`@jewellery/shared/api` is unchanged (shared with the admin app). The admin app's own
authentication is separate and untouched.

## 2. Transport and security

- Base path `/api/v1` (`VITE_API_BASE_URL` may override). In development and preview Vite proxies
  `/api` to `API_PROXY_TARGET` with `changeOrigin: false`, so the browser's `Origin` reaches the
  API. Production must serve the API on the same origin (reverse proxy) — see §8.
- `credentials: 'same-origin'`, `cache: 'no-store'`. The session cookie is HttpOnly
  (`ayra_session`, or `__Host-ayra_session` in production), SameSite=Lax, set and cleared only by
  the API. Script never reads, stores or sends a session token.
- CSRF: the API requires an exact trusted `Origin` on every mutation. There is no CSRF token to
  fetch. A rejection (`CSRF_REJECTED`) is shown as "This request could not be verified".
- Timeouts (15 s default) and caller aborts share one `AbortController`. Only idempotent GETs are
  retried, once, after a network failure or timeout. Mutations are never retried automatically;
  forms also block duplicate submission while a request is pending.
- Errors become `HttpError { status, code, message, details, requestId, retryAfter }`. Non-envelope
  responses (proxy 502/503/504, HTML) map by status. `VALIDATION_ERROR` details
  (`body.email` …) map to known form fields only.
- No logging of request bodies, passwords, tokens or cookies anywhere in the client.

## 3. Session state (`AuthProvider`)

`status`: `unknown` → (`signed-in` | `signed-out` | `unavailable`); `expired: true` marks a
session that ended while in use.

- Restored once per document from `GET /auth/session`. A ref guard makes the restore
  StrictMode-safe; concurrent `refresh()` calls share one request.
- Every local change (sign in, sign out, expiry, profile update) bumps a version; a response that
  started before the change is ignored, so a slow restore can never undo a sign-in or sign-out.
- `{ administrator }` responses never count as a customer session (the API may return one for a
  same-browser admin session when no Origin is sent).
- `unavailable` (network, timeout, 5xx) is not treated as signed out: account pages show a retry
  panel; guest browsing, bag, wishlist and checkout continue.
- Other tabs: a data-less `"changed"` message on `BroadcastChannel('ayra-auth')` makes them
  re-check the API. A tab returning to the foreground re-checks if the last check is over 60 s old.
- `withSession(call)`: a 401 `UNAUTHENTICATED` from an authenticated call marks the session
  expired; the guard then redirects to Sign In with `reason=expired`.
- Nothing about the session is written to Web Storage or readable cookies.

## 4. Flows

| Flow            | Request                                                  | Client behaviour                                                                                                           |
| --------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Register        | `POST /auth/register {fullName,email,password}`          | 202 → "Check your email" (no delivery claim, no sign-in). Same response for existing emails. Resend form.                  |
| Verify email    | `POST /auth/email-verification/confirm {token,password}` | Token read from the link and removed from the URL at once; password confirms ownership. `TOKEN_INVALID` → retry or resend. |
| Resend          | `POST /auth/email-verification {email}`                  | Neutral "request received" (the API issues at most one new link a minute).                                                 |
| Sign in         | `POST /auth/login {email,password}`                      | Generic `INVALID_CREDENTIALS` copy that also mentions unverified email; safe `returnTo`; passwords cleared each attempt.   |
| Session         | `GET /auth/session`                                      | See §3.                                                                                                                    |
| Sign out        | `POST /auth/logout`                                      | Signed out only after the API confirms; on failure re-check and say "You are still signed in".                             |
| Profile         | `PATCH /me {fullName?, mobile?}`                         | Only changed editable fields; `mobile: null` clears it; email read-only; "Profile saved" only after a 200.                 |
| Forgot password | `POST /auth/password-reset {email}`                      | Neutral result.                                                                                                            |
| Reset password  | `POST /auth/password-reset/confirm {token,password}`     | Token as above; `TOKEN_INVALID` → "request a new link"; success re-checks the session (the API ends all sessions).         |

Password policy: new passwords 15–128 Unicode code points (`[...value].length`), well-formed
Unicode, at most 256 UTF-16 units; spaces and paste allowed; no composition rules; never trimmed
or normalised. Sign-in and verification accept any existing password of 1–128 code points.

## 5. Routes

- `/account`, `/account/profile`, `/account/addresses`, `/account/orders`: guarded by
  `AccountLayout` (`unknown` → sized loading state; `signed-out` → `/account/sign-in?returnTo=…`).
- `/account/sign-in`, `/account/register`, `/account/forgot-password`, `/account/reset-password`,
  `/account/verify-email`: public; signed-in visitors leave sign-in and register for the account.
- `returnTo` accepts only same-origin, path-absolute storefront paths that are not auth screens.
- Checkout, bag and wishlist never require sign-in.

## 6. Guest data

Guest bag and wishlist stay in `localStorage` exactly as before and are not cleared on sign-in or
sign-out. There are no merge endpoints, so nothing is merged and no merge is claimed. The owner's
merge rules (bag: matching variants within limits; wishlist: dedupe by product ID) apply once the
backend provides cart and wishlist endpoints.

Bag identities are opaque: `isValidIdentity` checks only the backend `stableId` shape for both IDs;
whether a variant belongs to a product is checked against the catalogue record (`checkAddable`,
`resolveBagLine`), never inferred from the ID text.

## 7. Tests

- Unit (MOCKED, `client/src/tests/mockApi.js`): `phase19aAuthServices.test.js`,
  `phase19aAuthFlows.test.jsx`, plus updated Phase 11/12 tests. The default mock answers
  `GET /auth/session` with a signed-out guest; any undeclared route fails like a network error.
- Playwright UI (MOCKED via `page.route`): `tests/e2e/phase19a.spec.js`, `phase12.spec.js`. The
  shared fixture answers `/api/v1/auth/session` for the storefront origin only.
- LIVE backend (`client/e2e-live/`): `harness.mjs` starts a disposable `mongod` on its own port and
  temporary dbpath, the unmodified Phase 15 app with a test-only in-memory delivery adapter, and a
  loopback control server (read a link token, shift the auth clock). The built storefront runs in
  `vite preview` with the proxy pointed at it. Run from `frontend/client`:
  `npx playwright test -c e2e-live/playwright.live.config.js`. Nothing in the harness is part of
  any build; the control port is never proxied.

## 8. Release dependencies (not frontend work)

- **Email provider (release blocker):** the running API has no delivery adapter, so verification
  and reset links are not sent. Customers cannot verify or recover accounts until an owner-chosen
  provider is integrated on the backend. Verification and reset links must point to
  `/account/verify-email#token=…` and `/account/reset-password#token=…` (fragment preferred; the
  query form is accepted).
- **Same-origin deployment:** production must serve `/api` on the storefront origin so the
  `__Host-` cookie and Origin check work.
- Saved addresses, order history, server cart/wishlist and their guest merge need backend
  endpoints.
