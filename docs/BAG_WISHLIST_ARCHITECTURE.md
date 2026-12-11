# Bag and Wishlist Architecture (Phase 11)

Status: READY_FOR_REVIEW (2026-12-11). Not approved. Brand per `client/src/config/brand.js`
(Ayra Artificial Jewellery; the Phase 11 brief's "SIGMA" is the former name).

## 1. One store each, no duplicates

| Concern               | Module                                                       |
| --------------------- | ------------------------------------------------------------ |
| Bag rules (pure)      | `state/bagStore.js`                                          |
| Bag provider          | `state/BagContext.jsx` (`BagProvider`)                       |
| Wishlist rules (pure) | `state/wishlistStore.js`                                     |
| Wishlist provider     | `state/WishlistContext.jsx` (`WishlistProvider`)             |
| Storage helpers       | `state/storage.js` (try/catch wrappers, migration)           |
| Display resolution    | `services/bag` (`resolveBag`, `checkAddable`, …)             |
| Drawer open state     | `state/bagDrawer.js` + `state/BagDrawerProvider.jsx`         |
| Shared UI             | `components/bag` (line item, summary, empty, drawer)         |
| Pages (lazy chunks)   | `pages/BagPage` (`/bag`), `pages/WishlistPage` (`/wishlist`) |

Provider order (StorefrontLayout): `WishlistProvider > BagProvider > BagDrawerProvider > shell`.
The drawer component is lazy: its chunk is fetched the first time the bag is opened.

## 2. Bag line identity and quantity policy

- A line is keyed by `variantId`. Valid identity: both ids match `^[a-z0-9-]+$` and
  `variantId` starts with `${productId}--`. Same variant again increments; different variants stay
  separate lines.
- Quantity: positive safe integers only. `MAX_LINE_QUANTITY = 10` per line and `MAX_LINES = 50`
  are **frontend safeguards for the demonstration, not inventory**; real stock limits come from the
  Phase 17 cart-validation API.
- `addLine` returns `invalid` (bad identity/quantity), `limit` (line at max or bag full), `added`
  or `incremented`. `setLineQuantity` ignores invalid values (0, negative, fractional, NaN) and
  clamps above the max; it never removes a line. Removal is only `removeLine` (explicit Remove).
- Every add path calls `checkAddable(productId, variantId)` first (PDP and wishlist page): the
  variant must exist in the catalogue and be available.

## 3. Persistence

| Key                | Storage      | Shape                                                                         |
| ------------------ | ------------ | ----------------------------------------------------------------------------- |
| `ayra:bag:v2`      | localStorage | `{ version: 2, lines: [{productId, variantId, options, quantity, addedAt}] }` |
| `ayra:wishlist:v2` | localStorage | `{ version: 2, ids: [productId…] }` (max 200)                                 |

- Identity and quantity only: **no prices, names, images or personal data**. Prices are resolved
  from the catalogue at render time (integer paise; `resolveBag` checks safe-integer sums).
- Parsing is defensive: corrupted JSON, wrong types, unknown versions → empty; invalid lines are
  dropped; duplicates merge and clamp.
- Phase 10 sessionStorage keys (`ayra:bag:v1`, `storefront:wishlist:v1`) are migrated once and
  removed.
- Storage failures (private mode, quota) are caught; the bag keeps working in memory.
- Cross-tab sync through the `storage` event (including `localStorage.clear()`, `key === null`).

## 4. Resolution states

`resolveBagLine` → `available` (in subtotal), `unavailable` (variant exists but cannot be bought)
or `removed` (product/variant no longer in the catalogue). Unavailable and removed lines show a
reason, are excluded from the subtotal and block checkout (`checkoutReady === false`) until removed.
Drawer and page use the same `useBagActions` hook, so their totals always agree.

## 5. Summary honesty

Shows the merchandise subtotal only. Delivery is "Not yet calculated"; no shipping, tax, discount
or final total is invented. Copy states that prices are illustrative.

## 6. Drawer

Built on the shared `Drawer` (focus trap, inert background, scroll lock, Escape/backdrop close,
focus restore). Width 30rem (480 px) at ≥480 px, full width below; footer has safe-area padding.
Heading "Your Bag" (Marcellus), live status for changes, count, scrollable lines, pinned summary
with Proceed to Checkout (disabled when blocked), View Shopping Bag, and Continue Shopping at the
end of the list. Opened only by the header bag button (`aria-haspopup="dialog"`, label
"Bag, N items") or the PDP/wishlist "View bag" action — never automatically after an add, so there
are no repeated overlays.

## 7. Wishlist

Product-level by design: it stores product ids, not finish or size (stated on the page and in the
move-to-wishlist message). On `/wishlist`, Add to Bag appears only when the product's default
selection (its listed metal, never a ring size or length) is a complete, available variant
(`quickAddVariant`); otherwise Select Options links to the PDP. Adding keeps the item saved.
Unknown ids are ignored. Moving from bag to wishlist saves first and removes the line only when
the save succeeded; duplicates are impossible (set semantics).

## 8. Accessibility

Steppers: group label, Decrease/Increase "quantity of {name}", Decrease disabled at 1. Text actions
use `aria-label` ("Remove: {name}", "Move to Wishlist: {name}") that begins with the visible text.
Focus moves to the count after a removal; changes are announced through a polite status region.
axe (wcag2a/aa/22aa) is clean on `/bag`, the drawer and `/wishlist` in all three projects.

## 9. Backend contracts (future)

- `POST /api/cart/validate` `{lines:[{variantId, quantity}]}` → per-line `{status, unitPrice,
maxQuantity}` plus totals. Replaces client-side price resolution before checkout.
- Signed-in carts/wishlists (Phase 15+) merge guest storage on sign-in, then clear it.

## 10. Known limitations

- Prices and availability are mock catalogue data.
- The quantity max is a demonstration safeguard.
- No server cart; multi-device sync waits for accounts.
- Photography gaps: none new (existing product images reused).
