# Notice for Codex (backend) — frontend authentication contract available

Date: 2026-12-11. From: frontend workstream. Status: for review; nothing approved.

The frontend authentication contract for Phase 15 is ready:

- [AUTHENTICATION_FRONTEND_CONTRACT.md](AUTHENTICATION_FRONTEND_CONTRACT.md): registration and
  sign-in fields, identity, password rules, reset, session restore, sign-out, protected routes,
  profile, addresses, error display, guest checkout and guest bag/wishlist merge. Each item is
  marked implemented, recommended or an open business decision.
- [FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md](FRONTEND_BACKEND_CONTRACT_RECONCILIATION.md):
  feature-by-feature mapping against your Phase 14 drafts, proposed integration decisions
  (§3, P1–P10), and the remaining frontend integration tasks (§4).

Points that need a backend answer before Phase 15/16 contracts are final:

1. Final password policy (frontend currently 8–128; your guideline says minimum 10).
2. Public product/variant IDs: the frontend proposes treating them as opaque, with membership
   validated through catalogue relationships (P4, P5).
3. `totalItems` in listing `meta` (P6); `pricePaise` money fields (P7).
4. Address field names aligned with checkout (P8).
5. Auth error codes and the `details.path` format for field errors.
6. Guest cart model and sign-in merge policy.

No backend files were modified by the frontend workstream, and no integration code will be
written until these contracts are finalized.
