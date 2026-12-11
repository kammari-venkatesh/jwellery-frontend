# Checkout and Account Architecture (Phase 12)

Status: READY_FOR_REVIEW (2026-12-11). Not approved. **No real authentication, payment, order
creation or data transmission exists.** Every screen says so.

## 1. Routes (all lazy)

| Route                                                                              | Module                                       |
| ---------------------------------------------------------------------------------- | -------------------------------------------- |
| `/checkout`                                                                        | `pages/CheckoutPage` (own chunk)             |
| `/account` (Overview), `/account/profile`, `/account/addresses`, `/account/orders` | `pages/account` (`AccountLayout` + sections) |
| `/account/sign-in`, `/register`, `/forgot-password`, `/reset-password`             | `pages/account/AuthPages.jsx` (same chunk)   |

Header, footer and shell are reused unchanged (no route-specific simplification). The account
navigation's Wishlist item links to the canonical `/wishlist` (no duplicate page). A Preferences
section was not built: there are no real preferences to manage yet, and an empty settings page
would be filler (deviation from the brief, recorded here).

## 2. Checkout flow

Steps: **1 Contact & delivery → 2 Delivery options → 3 Payment → 4 Review**.

- Guards: empty bag → "Your bag is empty" with New Arrivals / Shop links; unavailable or removed
  lines (`resolveBag().checkoutReady === false`) → notice with "Review Your Bag". No step renders
  while blocked.
- Progress: `<nav aria-label="Checkout steps">` ordered list; current step `aria-current="step"`;
  completed or reachable steps are buttons; future steps are not operable until earlier steps are
  complete. Moving between steps focuses the step heading. Below 768 px non-current steps show
  their number only (labels stay available to assistive technology).
- Step 1 validates locally (required, email, Indian mobile, PIN, state from the list, India only).
  On failure: error summary with links, inline messages wired by `aria-describedby`,
  `aria-invalid`, focus on the first invalid field; values are preserved; errors update live after
  the first attempt.
- Step 2 reads `getDeliveryOptions()`; `DELIVERY_OPTIONS` is empty, so it says delivery methods,
  charges and timings are not available yet. No rates, ETAs, couriers, free delivery or
  serviceability are shown.
- Step 3 is a payment preview: states that no card, CVV, UPI PIN, bank or OTP details are ever
  requested, lists UPI / cards / net banking as "Not available yet". No inputs, no gateway, no
  Cash on Delivery claim, no security badges.
- Step 4 reviews pieces, variants, quantities, line totals, contact and address, delivery ("To be
  confirmed. No delivery charge is included.") and payment ("Not connected"), with Edit actions.
  **Place Order is disabled** and the adjacent text says ordering and payment are not connected,
  nothing was charged and the bag is unchanged. No order number, confirmation screen or bag
  clearing.
- Layout: 60/40 grid at ≥1024 px with a sticky Order Summary (`BagSummary` + item list); below
  that the summary sits above the step and collapses behind "Show order summary ₹…"
  (`aria-expanded`).

## 3. Personal data handling

- Form values live only in React state (`hooks/useFormFields.js`): never Web Storage, cookies or
  logs; never sent anywhere. Leaving `/checkout` discards them (documented limitation).
- Tests assert storage contains none of the entered values, that no non-GET request is made and
  that `console.log` is never called.
- Passwords (auth screens) are cleared from state after each attempt and never stored.

## 4. Reusable pieces

- `services/checkout`: `validators`, `validateValues`, `normalizeMobile`, `CONTACT_FIELDS`,
  `ADDRESS_FIELDS` (labels, `autocomplete`, `inputmode`, helpers, rules), `INDIAN_STATES`,
  `COUNTRY`, `getDeliveryOptions`, `buildOrderRequest`.
- `components/checkout`: `FormFields` (renders field definitions), `ErrorSummary`,
  `NotConnectedNotice`. Used by checkout, profile, addresses and auth screens.
- `services/account`: `accountService` — every method resolves `{ ok: false, status:
'not-connected' }` without a request.

## 5. Account area

`AccountLayout`: preview notice ("Account preview — you are not signed in") with Sign In / Create
Account, section navigation (sidebar ≥1024 px, horizontal list below), outlet. Overview ("Your
Account.") links to sections. Profile: empty editable form; Save validates and reports "Profile
not saved". Addresses: empty state + reusable address form; Save reports "Address not saved".
Orders: "No orders to show". No fake names, emails, addresses or orders.

## 6. Auth screens

Sign In, Create Account (password ≥ 8 characters, confirmation must match), Forgot Password,
Reset Password. Local validation only. A valid submit calls `accountService` and shows "Not
connected yet" with the specific consequence (no sign-in, no account created, no email sent,
password unchanged). No token, cookie, session or "welcome" state is ever created.

## 7. Accessibility

axe (wcag2a/aa/22aa) clean on `/checkout` with errors shown and on all account/auth routes in three
projects. Manual keyboard: tab order follows the visual order; Enter submits; step buttons and
Edit actions have explicit names; the summary toggle is a disclosure button.

## 8. Future API contracts (Phases 15 and 17)

> **Superseded paths (2026-12-11):** the backend drafts use `/api/v1/auth/*` and `/api/v1/me/*`.
> The agreed-direction contract is [AUTHENTICATION_FRONTEND_CONTRACT.md](AUTHENTICATION_FRONTEND_CONTRACT.md)
> and [FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md](FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md); the table
> below is the original Phase 12 sketch, kept for history.

| Purpose              | Endpoint                                       | Request                                  | Response                                                      |
| -------------------- | ---------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| Sign in              | `POST /api/auth/sign-in`                       | `{ email, password }`                    | `{ user }` + httpOnly session cookie                          |
| Register             | `POST /api/auth/register`                      | `{ fullName, email, mobile?, password }` | `{ user }` + session, or field errors                         |
| Password reset       | `POST /api/auth/password-reset`                | `{ email }`                              | `202` always (no account enumeration)                         |
| Reset confirm        | `POST /api/auth/password-reset/confirm`        | `{ token, password }`                    | `204` or `{ error: 'token-expired' }`                         |
| Profile              | `GET/PATCH /api/account/profile`               | `{ fullName, email, mobile }`            | `{ profile }`                                                 |
| Addresses            | `GET/POST/PATCH/DELETE /api/account/addresses` | address fields (§4)                      | `{ addresses }`                                               |
| Orders               | `GET /api/account/orders`                      | —                                        | `{ orders: [{ id, number, status, total }] }`                 |
| Cart validation      | `POST /api/cart/validate`                      | `{ lines: [{ variantId, quantity }] }`   | per-line `status`, `unitPrice`, `maxQuantity`                 |
| Shipping quotes      | `POST /api/shipping/quotes`                    | `{ pinCode, lines }`                     | `{ serviceable, options: [{ id, label, charge, estimate }] }` |
| Order creation       | `POST /api/orders`                             | `buildOrderRequest()` shape (no prices)  | `{ orderId, payable }`                                        |
| Payment initiation   | `POST /api/payments`                           | `{ orderId }`                            | provider order/session for hosted checkout                    |
| Payment verification | `POST /api/payments/verify` (+ webhook)        | provider signature payload               | `{ status: 'paid' \| 'failed' }`                              |

Server-side rules: the server prices every line, re-checks availability, owns session cookies
(httpOnly, Secure, SameSite), never returns password hashes, and payment details are handled only by
the provider's hosted flow.

## 9. Limitations

- Leaving checkout loses entered details (by design: nothing is persisted).
- Validation is format-only; no address lookup or serviceability.
- Profile and address forms cannot save; no signed-in state exists.
