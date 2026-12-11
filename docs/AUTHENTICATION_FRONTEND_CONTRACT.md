# Authentication Frontend Contract

Status: **Integrated in Phase 19A (READY_FOR_REVIEW, not approved)** — 2026-12-11. Replaces the
pre-Phase 15 draft. Brand: AYRA — Artificial Jewellery; market India; currency INR.

This document records the contract the storefront implements against the **actual** Phase 15
backend (`backend/src/routes/v1/auth.routes.js`, `validation/auth.js`, `middlewares/csrf.js`).
Backend documents remain authoritative for server behaviour. Architecture and file map:
`AUTHENTICATION_INTEGRATION_ARCHITECTURE.md`.

## 1. Owner-approved decisions (final)

| Decision                                  | Storefront implementation                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Guest checkout enabled                    | Checkout, bag and wishlist never require sign-in.                                                        |
| Login by email and password               | Only email + password. No OTP, social or magic-link login.                                               |
| Customer session 24 h                     | Server-side absolute expiry; the client detects the end (401 / session check) and asks to sign in again. |
| Admin session 4 h                         | Admin app only; the storefront never treats an `administrator` session as a customer.                    |
| Password 15–128 code points               | Counted with `[...value].length`; no trimming, normalising, truncation or composition rules.             |
| Email verification required               | Registration never signs in; sign-in is refused until the email is verified.                             |
| Guest bag merge                           | Matching variants merged within limits — **pending backend cart endpoints**; guest data kept as is.      |
| Guest wishlist merge                      | Deduplicate by product ID — **pending backend wishlist endpoints**; guest data kept as is.               |
| Opaque IDs                                | No ID-format inference; product–variant membership checked against catalogue records.                    |
| Money in integer paise                    | Unchanged client rule.                                                                                   |
| Wishlist product-level, bag variant-level | Unchanged.                                                                                               |

Undecided (not invented anywhere in the client): email provider, payment gateway, shipping
provider and charges, COD, tax and invoicing, supplier specifications, prices and inventory.

## 2. Transport

- Base `/api/v1`, same origin. Envelope `{ success, data, requestId }` /
  `{ success: false, error: { code, message, details? }, requestId }`.
- Session: HttpOnly cookie `ayra_session` (non-production) / `__Host-ayra_session` (production),
  SameSite=Lax, Path=/. Requests use `credentials: 'same-origin'`. No token in script or storage.
- CSRF: trusted `Origin` required on every mutation (no token). `403 CSRF_REJECTED` otherwise.
- No refresh endpoint: sessions have an absolute lifetime.

## 3. Endpoints used

| Endpoint                                | Body                                             | Success                                                           |
| --------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------- |
| `GET /auth/session`                     | —                                                | 200 `{ customer }` \| `{ administrator }` \| `{ customer: null }` |
| `POST /auth/register`                   | `{ fullName, email, password }`                  | 202 `{ accepted: true }` (also for existing emails)               |
| `POST /auth/email-verification`         | `{ email }`                                      | 202                                                               |
| `POST /auth/email-verification/confirm` | `{ token, password }`                            | 200 `{ emailVerified: true }`                                     |
| `POST /auth/login`                      | `{ email, password }`                            | 200 `{ customer }` + cookie                                       |
| `POST /auth/logout`                     | —                                                | 200 `{ signedOut: true }`                                         |
| `GET /me` / `PATCH /me`                 | `{ fullName?, mobile? }` (`mobile: null` clears) | 200 `{ customer }`                                                |
| `POST /auth/password-reset`             | `{ email }`                                      | 202                                                               |
| `POST /auth/password-reset/confirm`     | `{ token, password }`                            | 200 `{ passwordChanged: true }`; all sessions end                 |

Customer: `{ id, fullName, email, mobile (E.164 | null), emailVerified, createdAt }`.

## 4. Error handling

| Code                  | Status | Storefront copy / behaviour                                                             |
| --------------------- | ------ | --------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`    | 400    | Field messages for known fields (`details[].path` without `body.`), plus a summary.     |
| `INVALID_CREDENTIALS` | 401    | "The email or password is incorrect, or this email address has not been verified yet."  |
| `TOKEN_INVALID`       | 400    | Verify: expired / used / wrong password → retry or request a new link. Reset: new link. |
| `UNAUTHENTICATED`     | 401    | Session ended → Sign In with "Your session has ended".                                  |
| `FORBIDDEN`           | 403    | Neutral "not available for your account".                                               |
| `CSRF_REJECTED`       | 403    | "This request could not be verified. Reload the page and try again."                    |
| `RATE_LIMITED`        | 429    | "Too many attempts…", using `Retry-After` when present.                                 |
| `SERVICE_UNAVAILABLE` | 503    | "Accounts are temporarily unavailable"; account pages offer Try Again.                  |
| network / timeout     | —      | Connection copy; GETs retried once; mutations never retried automatically.              |
| anything else         | 5xx    | Generic message with the request ID as a reference.                                     |

Raw server messages are never displayed.

## 5. Links in emails (backend / provider requirement)

- Verification: `/account/verify-email#token=<43-char token>`
- Reset: `/account/reset-password#token=<43-char token>`

The fragment form is preferred (not sent to servers or logs); `?token=` is also accepted. The page
removes the token from the address bar immediately and keeps it only in memory.

## 6. Not available yet (honest states in the UI)

- Saved addresses (`/me/addresses` not implemented) — "Saved addresses are not available yet".
- Order history — "No orders to show"; ordering not connected.
- Email change — email is read-only in the profile.
- Server cart/wishlist and guest merge — guest data stays on the device; no merge claimed.
- **Email delivery — release blocker:** no provider is configured, so links are not sent.
