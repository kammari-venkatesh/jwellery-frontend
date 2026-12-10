# Project Requirements

## 1. Confirmed requirements

**Product**

- A premium luxury jewellery e-commerce platform with editorial, quiet-luxury design and high performance.
- Customer storefront and a separate admin application, backed by a REST API.
- Delivered in strictly controlled phases (see PROJECT_ROADMAP.md). Each phase needs explicit approval before the next starts.

**Technology** (mandatory)

- Frontends: React, Vite, JavaScript (ES modules), React Router, plain CSS + CSS Modules + custom-property tokens, Lucide icons when needed.
- Backend: Node.js, Express, MongoDB with Mongoose, REST, Zod, Helmet, explicit CORS, structured logging.
- Testing: Vitest, React Testing Library, Supertest, Playwright.
- Excluded: Tailwind, Bootstrap, Material UI, shadcn/ui, Chakra, Next.js, PostgreSQL/MySQL, templates, TypeScript (unless approved), unnecessary dependencies.

**Design** (approved)

- Palette: Warm Ivory `#FAF8F3`, Soft Sand `#E9DFD0`, Champagne Gold `#B69B69`, Deep Charcoal `#302A24`, Pure White `#FFFFFF`.
- Typography: Marcellus 400 (display) and Inter 400/500/600 (body), self-hosted.
- Quiet-luxury principles and restrictions as listed in DESIGN_SYSTEM.md §5.

**Engineering**

- Financial values as integer minor units, with authoritative server-side pricing, immutable order snapshots, atomic inventory, idempotent payments and signature-verified webhooks.
- Versioned API (`/api/v1`) with standard success, error and paginated envelopes.

**Approved at the Phase 00 review (2026-12-10)**

- Backend development port **5001** (not 5000) with a configurable `PORT` (ADR-006).
- The existing `Jwellery/` directory is the monorepo root (ADR-015). No unnecessary empty directories (ADR-014).
- Self-hosted Marcellus and Inter fonts. **Inter for all prices, currency symbols and financial values** (ADR-004).
- Pure CSS + CSS Modules architecture (ADR-016).
- Mocked database tests as temporary database-independent verification, alongside an opt-in live suite (ADR-017).
- Permanent typography and colour rules: DESIGN_SYSTEM.md §1–2.
- Semantic colours (2026-12-10): success `#2F6B3F`, error `#9B2C2C`, warning `#7A5200`, information `#2C5577`, secondary text = Deep Charcoal at 78% opacity. They are for functional UI states and supporting text only, and never replace or modify the brand palette (ADR-020).

## 2. Proposed requirements (need approval)

- Accessible champagne text tone, only if gold-coloured text on light surfaces is ever required (DESIGN_SYSTEM.md §1).
- Same-origin `/api` routing in production (ARCHITECTURE.md §4).
- HTTP-only cookie sessions with refresh-token rotation, and admin MFA (SECURITY_GUIDELINES.md).
- Inventory reservations with a 15-minute TTL at checkout.
- Prerendering + metadata injection (or Vite SSR) for storefront SEO.
- WCAG 2.2 AA as the accessibility target.
- Supported browsers: the last 2 versions of Chrome, Edge, Firefox and Safari (including iOS Safari).

## 3. Pending business decisions

| #   | Decision                                                                                           | Blocks                |
| --- | -------------------------------------------------------------------------------------------------- | --------------------- |
| B1  | **Brand name**, logo and wordmark (currently the placeholder "Jewellery")                          | Phase 01–02           |
| B2  | **Product range and materials**: gold, diamond, silver, platinum, lab-grown, fashion or artificial | Phases 04, 10, 14, 16 |
| B3  | **Pricing model**: fixed prices or live metal-rate pricing (rate source, update frequency)         | Phases 10, 16, 17     |
| B4  | GST rates, HSN codes, making-charge rules, invoice format                                          | Phase 17              |
| B5  | Certification and hallmarking requirements (BIS HUID, IGI/GIA, etc.)                               | Phases 10, 16         |
| B6  | Shipping coverage (India only? international?), insured shipping partner                           | Phase 17              |
| B7  | Payment methods (Razorpay confirmed for planning; COD? EMI?)                                       | Phase 17              |
| B8  | Returns, exchange and buy-back policy                                                              | Phases 13, 17         |
| B9  | Guest checkout vs. mandatory account                                                               | Phases 12, 15         |
| B10 | Content ownership: photography, copy, brand story (no fabricated claims or reviews)                | Phases 03–08          |
| B11 | Hosting provider, domains, MongoDB Atlas tier and region, budget for paid services                 | Phases 14, 21         |
| B12 | Languages and currencies beyond English/INR                                                        | Phase 01              |
| B13 | Admin roles and staff workflows                                                                    | Phase 18              |
| B14 | Data retention periods and privacy-policy owner                                                    | Phase 13              |

## 4. Explicit exclusions (Phase 00)

No homepage sections, navigation, hero, product cards or listings, wishlist, cart, checkout, authentication, admin features, payment, media, shipping, email or WhatsApp integrations, real product schemas, seed data, or production deployment. No fabricated products, reviews, certifications, business claims or analytics.

## 5. Dependencies and assumptions

- Node.js 24 LTS and npm 11 on developer machines and CI.
- A MongoDB instance (local or Atlas) becomes necessary from Phase 14. Transactions need a replica set.
- Third-party accounts (Razorpay, Cloudinary, shipping, email, WhatsApp Business) will be created by the business owner when their phases start. No accounts are created by the development process without approval.
- Primary market is India (INR, `en-IN` locale, Indian pincodes, DPDP Act 2023).
- The GitHub repository and remote CI do not exist yet. The workflow file is ready but has not run remotely.
- Live MongoDB verification in Phase 00 used a temporary local `mongod` 8.2.6 (a binary already cached on the developer machine, verified as signed by MongoDB, Inc.) on 127.0.0.1 with a `jewellery_test` database. No production database or paid infrastructure was used, and no system service was installed.
