# Supporting Pages Architecture (Phase 13)

Status: READY_FOR_REVIEW (2026-12-11). Not approved. Phase 14 not started.

## 1. Routes

All are existing canonical routes (they served the "Coming soon" PreviewPage until now), plus three
new ones. One lazy chunk (`pages/content`) serves them all; content lives in
`config/supportingPages.js`.

| Route               | Title                      | Layout    | Notes                                                          |
| ------------------- | -------------------------- | --------- | -------------------------------------------------------------- |
| `/story`            | Beauty in Every Detail.    | editorial | eyebrow and breadcrumb "Our Brand Story"; existing brand image |
| `/lookbook`         | Style Edit & Lookbook      | editorial | the four existing lifestyle images → category listings         |
| `/assistance`       | Personal Assistance        | support   | the contact page: topics + contact form preview                |
| `/faq` (new)        | Frequently Asked Questions | support   | 7 Accordion groups                                             |
| `/shipping-info`    | Delivery & Packaging       | support   | pending foundations                                            |
| `/returns` (new)    | Returns & Exchanges        | support   | pending foundations                                            |
| `/payment-info`     | Shopping & Payments        | support   | prices illustrative; payment not connected                     |
| `/care`             | Quality, Materials & Care  | support   | conservative artificial-jewellery care                         |
| `/size-guide` (new) | Size Guide                 | support   | the PDP size-guide instructions                                |
| `/privacy`          | Privacy Policy             | policy    | describes current device storage                               |
| `/terms`            | Terms of Use               | policy    | preview statement + pending terms                              |
| `/cookies`          | Cookie Preferences         | policy    | no cookies set; no consent mechanism needed                    |
| `/accessibility`    | Accessibility Statement    | policy    | WCAG 2.2 AA target, method, limitations                        |

Not built: a separate gifting information page (navigation needs none: the gifting links point to
the `/gifting` listing routes, which are unchanged) and a separate `/contact` route
(`/assistance` is the canonical contact page; a second route would duplicate it). The footer's
labels and links are unchanged (protected); `/faq`, `/returns` and `/size-guide` are reached from
the client-care navigation, Personal Assistance and the not-found page.

`pages/PreviewPage` is no longer routed (kept on disk, unused; removal is a follow-up for review).

## 2. Layouts

- **Editorial** (`/story`, `/lookbook`): centred Marcellus display title, wide imagery, a narrow
  measure for text, CTA buttons.
- **Support**: Marcellus h2-scale title, reading column (≤46rem, paragraphs ≤62ch) and a sticky
  "Client care" side navigation (`aria-current` on the current page; below the content on small
  screens).
- **Policy**: deliberately plainer and document-like — body-face title, a "Draft — awaiting
  approval. … not yet in force and is not legal advice." status box, numbered body-face section
  headings, a "Policies" side navigation.

All three use breadcrumbs (Home › Our House / Client Care / Legal › page), `pageTitle()` titles and
a meta description from the intro.

## 3. Content rules

- No invented business facts. Founding history, artisans, materials, sustainability, contact
  details, delivery times and charges, return windows, payment methods and legal terms are stated
  as pending until the owner confirms them. A unit test scans every page for typical invented
  claims (free delivery, COD, N-day returns, "since 19xx", handcrafted, hypoallergenic,
  hallmark/certified, phone numbers and emails).
- Statements about the website's own behaviour (what is stored on the device, that forms are not
  sent, that no cookies or trackers are used) describe the current code; `DEVICE_STORAGE` must be
  updated whenever storage changes.
- Care guidance is generic and conservative for fashion jewellery (avoid moisture, cosmetics and
  chemicals; store separately; dry soft-cloth cleaning; no ultrasonic cleaners).
- Size guide: `data/sizeGuides.js` is now the single source for both the PDP modal and
  `/size-guide`; no charts or conversions until verified (`SIZE_SYSTEMS[*].chart`).
- Lookbook: existing campaign photography only (decorative `alt=""` because each image sits in a
  link named by its caption); links go to category listings, never to specific products.
- Contact form: local validation only; "Message not sent" result; nothing stored, logged or sent.

## 4. Link integrity

`tests/e2e/phase13.spec.js` crawls the homepage, listing, PDP, bag, wishlist, checkout, account,
sign-in and all 13 supporting pages, collects every internal link (56 unique targets) and visits
each: none lands on the not-found page, and no link is empty or `#`. Internal links are router
links (same document); back/forward and scroll restoration are verified. Unknown routes show the
not-found page with Home, Shop all jewellery and Personal assistance links.

## 5. Verification

Unit (`phase13Supporting.test.jsx`, 22 tests); browser: axe (wcag2a/aa/22aa) clean and no
horizontal overflow on all 13 pages × 3 projects; widths 320–1920 for five representative pages
(no overflow, ≤ ~90 characters per line); keyboard FAQ and contact form. Artifacts:
`artifacts/phase13/` (28 screenshots, 2 recordings).

## 6. Pending for the owner

Contact details and hours; delivery charges, times, packaging and tracking; returns/exchanges;
accepted payment methods; invoices/taxes; verified materials and size charts; the brand story;
approved legal text (privacy, terms) and an accessibility feedback route.
