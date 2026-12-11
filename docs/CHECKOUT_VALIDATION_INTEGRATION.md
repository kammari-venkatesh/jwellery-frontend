# Checkout Validation Integration (Phase 19C)

**Commercial order placement remains BLOCKED.** Checkout ends at Review with Place Order disabled.

## What runs

At the Review step the storefront calls `POST /checkout/quote` once per distinct request (guest or
customer). The quote:

- is side-effect free: no order, no reservation, no payment and no stored personal data, because no
  sandbox policy is configured;
- reuses the same validated body as `POST /checkout/validate`, which is therefore not called
  separately;
- never polls.

Body (`services/checkout/orderContract.js → buildQuoteRequest`):

```json
{
  "version": 1,
  "lines": [{ "productId": "…", "variantId": "…", "quantity": 1 }],
  "contact": { "fullName": "…", "email": "…", "mobile": "9876543210" },
  "deliveryAddress": {
    "line1": "…",
    "line2": null,
    "city": "…",
    "state": "Karnataka",
    "pinCode": "560001",
    "country": "IN"
  },
  "deliveryOptionId": null
}
```

## What is shown (`components/checkout/CheckoutQuote.jsx`)

| Server field                                           | Display                                                                                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `lines[].status` other than `available`                | Per-line problem: "Only N available now", "Now sold out", "Currently unavailable" or "No longer part of the collection"                                                                          |
| `lines[].unitPricePaise` ≠ the price the bag showed    | "price changed from ₹X to ₹Y each". The customer is told; nothing is silently accepted, and Place Order is disabled regardless                                                                   |
| `totals.merchandiseSubtotalPaise`                      | Merchandise subtotal, exact paise                                                                                                                                                                |
| `shippingPaise` / `taxPaise` / `payablePaise` = `null` | "Not yet calculated" (never ₹0)                                                                                                                                                                  |
| `blockers`                                             | `SHIPPING_POLICY_PENDING`: delivery charges not set yet. `TAX_POLICY_PENDING`: tax not set up yet. `PAYMENT_PROVIDER_UNAVAILABLE`: online payment not connected. `CART_INVALID`: review your bag |
| Request failure                                        | "We could not check your order just now" + Try again                                                                                                                                             |

`normalizeQuote` forces `payable: false`. Even a sandbox `payable` quote would never enable
anything in the storefront.

## Signed-in checkout

- The account bag (server) is the source. A loading or failed account bag shows a loading or error
  screen with retry, never "Your bag is empty".
- Saved addresses come from `GET /me/addresses` and are offered as "Use a saved address", which
  fills the form in memory only. Email always comes from the customer's input.

## Unchanged guarantees

- No payment selectors, card, UPI or OTP fields.
- No order success screen.
- No sandbox calls.
- No `POST /orders` request (asserted in the LIVE test).
- No contact or address data in Web Storage (asserted in the LIVE test).
- The preview notice now states that details are sent once, at Review, to check the bag and
  address, and are not saved.
