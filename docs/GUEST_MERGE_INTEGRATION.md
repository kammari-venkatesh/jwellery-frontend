# Guest → Account Merge Integration (Phase 19C)

Endpoints:

- `POST /me/cart/merge` with `{lines:[{productId,variantId,quantity}]}` (≤ 50 lines).
- `POST /me/wishlist/merge` with `{productIds}` (≤ 200).

Both take an `Idempotency-Key` header (`^[A-Za-z0-9._:-]{8,128}$`). Code:

- `services/commerce/guestMerge.js` (pure functions)
- `state/useAccountMerge.js` (lifecycle)

## When a merge starts

| Trigger                                                                                                   | Merge?                                        |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Sign-in completed **in this tab** (`AuthProvider.signInSerial` increments) and the device has guest data  | Yes, once                                     |
| Session restore on page load or reload                                                                    | **No**                                        |
| Another tab signs in (BroadcastChannel)                                                                   | **No** (that tab merges its own device data)  |
| An operation for the same customer is still pending in this tab's sessionStorage (an interrupted request) | Resumes it, with the **same key and payload** |
| A pending record belongs to a different customer                                                          | Discarded; never sent                         |

These rules prevent automatic merge loops. After three ambiguous attempts the merge stops and shows
**Try again** (an explicit retry with the same key and payload).

## The operation

1. **Snapshot.** The canonical payload is identity and quantity only. No prices, options,
   timestamps, names or personal data are sent.
2. **Pending record.** `sessionStorage['ayra:commerce-merge:v1']` holds
   `{bag?|wishlist?: {customerId, key, payload, attempts}}`. It contains no prices, personal data,
   tokens or account data, and it is removed on acknowledgement or definite refusal.
3. **Send** with `Idempotency-Key: bag:<uuid>` or `wishlist:<uuid>`.
4. **Outcomes:**
   - **Acknowledged (200):** apply the acknowledgements (below), clear the record, then re-read the
     account resource. The returned cart may be a replay that predates later changes.
   - **Ambiguous** (network error, timeout or 5xx; the server may have applied it): retry with the
     same key and payload after 400 ms, then 800 ms. The server replays the stored acknowledgement,
     so quantities are never doubled.
   - **Definite refusal** (400, 401, 403, or 409 key conflict): drop the record. Guest data stays
     untouched on the device and a notice says so.

## Applying acknowledgements

- **Bag:** for each guest line that was sent:
  - If the line is **unchanged** since the snapshot (same product, same quantity), subtract
    `acceptedQuantity`. Remove the line when it reaches 0.
  - `rejected` (`acceptedQuantity: 0`) keeps the line whole on the device.
  - A line the guest changed while the merge was in flight is kept whole. Its acknowledged quantity
    is already in the account bag; nothing is subtracted from a value it was not computed against.
  - Lines that were not sent (beyond the 50-line limit) are kept.
- **Wishlist:** `accepted` and `already-present` remove the guest save; `rejected` keeps it.

Guest data is never cleared before a successful acknowledgement, and never because a request failed.

## Customer notice

A concise status that does not block anything:

- "2 pieces were added to your bag; one piece could not be added and stays on this device."
- Adjusted quantities are described as "reduced to what is available or allowed".

It never claims that more was merged than the server acknowledged.

## Verified

- **MOCKED (unit):** acknowledgement maths, changed-line protection, same-key retry after a
  network failure, a refusal keeping the device bag, no merge on session restore.
- **LIVE:** a merge with a server-rejected line staying on the device; a forced lost
  acknowledgement (the browser aborts the response after the server applied it) retried with the
  same key without doubling; a wishlist merge; no merge on reload.
