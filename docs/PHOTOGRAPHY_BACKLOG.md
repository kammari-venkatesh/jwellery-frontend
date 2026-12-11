# Photography Replacement Backlog

This log tracks every temporary, derived, or deferred campaign photograph across the storefront so final production photography can be supplied cleanly without blocking frontend development.

---

## 1. Opening Animation HD Photography (Slots 06 & 07)

Status: **INTEGRATED — 3 OF 4 MEET TARGET; DESKTOP SLOT 06 AWAITING A HIGHER-RESOLUTION FILE** (updated 2026-12-10 by Claude). This item does not block further storefront development.

The opening animation is **frozen** (owner acceptance, 2026-12-10). The higher-resolution desktop `intro-06.webp` remains a **pre-launch requirement**; see `client/src/assets/intro/README.md`.

| File                   | Installed                           | Meets target?                 | Notes                                                                                                         |
| ---------------------- | ----------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `intro-06.webp`        | `2000 × 1125`, 156 KB (as supplied) | **No** (78% of 2560 px width) | Kept temporarily, not upscaled. Replace with the original master (expected `2720 × 1530`) under the same name |
| `intro-06-mobile.webp` | `1530 × 2720`, 317 KB               | Yes                           | From the owner's PNG master, WebP q88, native size                                                            |
| `intro-07.webp`        | `2720 × 1530`, 568 KB               | Yes                           | From the owner's PNG master, WebP q88, native size                                                            |
| `intro-07-mobile.webp` | `1530 × 2720`, 716 KB               | Yes                           | From the owner's PNG master, WebP q88, native size                                                            |

- The temporary ivory glow behind the black `SIGMA` wordmark has been **removed**; the new slot 07 photographs give it natural contrast.
- **Safe light fallback:** slot 07 no longer falls back to the dark video poster. If its photograph fails, or has not arrived when its reveal begins, the frame is a plain Warm Ivory (`#FAF8F3`) surface behind the black wordmark. Any slot whose photograph is late at its reveal switches to its tonal surface while still masked and never swaps mid-animation. Timeline durations are unchanged.
- Regression results: see `client/src/assets/intro/README.md`.

The table below records the original brief.

| Slot / Target Path (`frontend/client/src/assets/intro/`) | Aspect Ratio     | Required Minimum (Preferred)            | Target Weight (WebP) | Temporary Fallback Before Integration                           | Creative Direction                                                                                                                                                                     |
| -------------------------------------------------------- | ---------------- | --------------------------------------- | -------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intro-06.webp`                                          | `16:9` landscape | `2560 × 1440` (`3840 × 2160` preferred) | `~200–700 KB`        | `lifestyle/lifestyle-earring-edit.webp` (`756 × 1008`)          | Sophisticated female model wearing champagne gold and diamond jewellery in draped warm ivory silk, natural skin texture, subject in central ~70% to stay sharp under `1.3×` zoom       |
| `intro-06-mobile.webp`                                   | `9:16` portrait  | `1440 × 2560`                           | `~200–350 KB`        | Same slot portrait fallback                                     | Dedicated portrait composition matching `intro-06.webp` styling (not a cropped landscape frame)                                                                                        |
| `intro-07.webp`                                          | `16:9` landscape | `2560 × 1440` (`3840 × 2160` preferred) | `~200–700 KB`        | `images/hero-campaign-video-desktop-poster.webp` (`1280 × 720`) | Signature champagne gold & diamond jewellery against luminous ivory silk, arranged toward outer areas with calm light ivory negative space at centre behind the black `SIGMA` wordmark |
| `intro-07-mobile.webp`                                   | `9:16` portrait  | `1440 × 2560`                           | `~200–350 KB`        | `images/hero-campaign-video-mobile-poster.webp` (`540 × 960`)   | Dedicated mobile portrait composition matching `intro-07.webp`, preserving calm central negative space behind the wordmark                                                             |

**Historical AI Generation Limitations Recorded (Prior Blocker Resolved via Owner Assets):**

- Live invocation of `image-generator` (`gemini-nano-banana-3`) returned:
  `HTTP 503 UNAVAILABLE: No capacity available for model gemini-nano-banana-3 on the server` (following prior `HTTP 429 RESOURCE_EXHAUSTED` quota limits).
- Even when capacity is available, the model's maximum native output resolution observed in this session is `1344 × 756` (`16:9`) and `756 × 1344` (`9:16`), which is ~`1.9×–2.86×` below the required `2560 × 1440` / `3840 × 2160` / `1440 × 2560` native campaign targets for the opening `1.3×` zoom sequence.
- Antigravity halted AI generation cleanly without upscaling smaller images; integration and animation verification of the owner-supplied files sit with Claude.

---

## 2. Phase 06 Deferred Dedicated Photography

| Homepage Section                                 | Target Replacement                                                          | Current Temporary Source                                                                    | Generation Blocker            |
| ------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------- |
| The Art of Gifting (`#art-of-gifting`)           | Unbranded ivory keepsake jewellery box & champagne satin ribbon photography | `client/src/assets/gifting/gifting-temporary-campaign.webp` (derived `1080×810` still life) | `HTTP 429 RESOURCE_EXHAUSTED` |
| Shop by Occasion — Wedding (`#shop-by-occasion`) | Bespoke Indian bridal jewellery portrait editorial                          | `client/src/assets/occasions/occasion-wedding.webp` (derived bridal ring on silk)           | `HTTP 429 RESOURCE_EXHAUSTED` |

---

## 3. Phase 07 Deferred Dedicated Photography

| Homepage Section                                  | Target Replacement                                                                 | Current Temporary Source                                                     | Generation Blocker     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------- |
| Brand Story & Craftsmanship (`#brand-story`)      | Jeweller hands inspecting a finished piece on a warm workbench with loupe          | `client/src/assets/brand/brand-story-temporary-detail.webp` (`756×1008`)     | `HTTP 503 UNAVAILABLE` |
| Lifestyle & Social Gallery (`#lifestyle-gallery`) | 4 bespoke worn lifestyle portraits (Rings, Earrings, Layered Necklaces, Bracelets) | `client/src/assets/lifestyle/lifestyle-*.webp` (`756×1008`, 4 derived edits) | `HTTP 503 UNAVAILABLE` |

---

## 4. Phase 09 Expanded Mock Catalogue Photography (`client/src/data/mock/catalogue.js`)

The illustrative Phase 09 catalogue expands from `7` homepage demonstration items to `24` structured items (`6` per primary category: Rings, Earrings, Necklaces, Bracelets) while keeping existing `assets/editorial/` lazy megamenu deferral intact. Distinct product photography per SKU remains pending for real inventory integration (`Phase 16`):

| Category (`6` SKUs Each)             | Shared Temporary Assets Currently Mapped (`products/` + `lifestyle/`)                                                                             | Deferred Replacement Scope                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Rings (`demo-ring-01`..`06`)         | `product-verona-rings.webp`, `product-celeste-necklace-worn.webp`, `lifestyle-ring-edit.webp`, category hero solitaire (`solitaire`/`ring` crops) | Unique silhouette/metal studio + on-hand photos per SKU (`18` additional assets when final inventory ships) |
| Earrings (`demo-earrings-01`..`06`)  | `product-lumiere-earrings-worn.webp`, `product-onda-hoops.webp`, `lifestyle-earring-edit.webp`                                                    | Distinct stud, hoop, huggie, and drop studio + worn pair photography                                        |
| Necklaces (`demo-necklace-01`..`06`) | `product-celeste-necklace-worn.webp`, `lifestyle-layering-edit.webp`, `lifestyle-ring-edit.webp`                                                  | Distinct solitaire, herringbone, station, and layering necklace studio + worn frames                        |
| Bracelets (`demo-bracelet-01`..`06`) | `lifestyle-bracelet-edit.webp`, `product-onda-hoops.webp`, `lifestyle-ring-edit.webp`                                                             | Distinct tennis, cuff, pearl station, rope chain, and pavé bangle studio + wrist shots                      |

---

## 5. Phase 10 Product Detail Page — photography and specification gaps (2026-12-11)

No new photographs were created, generated, upscaled or colour-shifted for Phase 10, and the
opening photographs and hero video were not touched. Every gallery shows only the photographs
already mapped to that product in `catalogue.js` (duplicates removed). Each photograph is tagged
in `data/mock/productDetails.js` as `this-piece` or `illustrative`; illustrative photographs carry
the caption "Illustrative image. Photography of this exact piece is being prepared."

| Product(s)                                                                                                       | Gallery status                                                                                                                            | Needed                                                                                              |
| ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Aurelia ring (`demo-ring-01`), Celeste necklace (`demo-necklace-01`), Lumière earrings (`demo-earrings-01`)      | Studio + worn photographs of this design (2)                                                                                              | Detail/macro shot; one set per offered metal (Rose/White Gold, Yellow Gold for Celeste/Lumière)     |
| Riviera bracelet (`demo-bracelet-01`)                                                                            | Studio photograph of this design (1)                                                                                                      | Worn + detail shots                                                                                 |
| Solenne (`demo-ring-02`), Onda (`demo-earrings-02`), Verona (`demo-ring-03`)                                     | Primary of this design; second image is a borrowed campaign/lifestyle image                                                               | Worn + detail shots; per-metal sets (Solenne, Verona); per-size hoop shots (Onda)                   |
| Remaining 17 pieces (`demo-ring-04..06`, `demo-earrings-03..06`, `demo-necklace-02..06`, `demo-bracelet-02..06`) | Every image borrowed from another piece or a category/collection/occasion campaign (e.g. Lia band shows the Aurelia solitaire photograph) | Full dedicated set: studio front, angle/profile, worn, detail; per-metal / per-length where offered |

Per-metal photography: only the catalogue's listed metal is treated as photographed. Selecting
another metal keeps the same images and says "Shown in <metal>. Photography in <selected> is
being prepared." Zoom is limited to the true pixel size of the current 720–1080 px files, so
desktop users see no zoom until higher-resolution masters (≥ 2000 px long edge recommended)
are supplied.

Specification data still required from the owner (not invented on the PDP): verified materials,
plating and stones per finish (current `material` strings such as "18k yellow gold · 0.50 ct"
are Phase 09 demonstration text that conflicts with the artificial-jewellery positioning),
measurements, brand size charts and conversions, care instructions, delivery/returns terms.

## Phases 11–13 (2026-12-11)

No new photography generated. Bag, wishlist and checkout reuse catalogue product images; `/story` reuses the temporary brand-story detail image; `/lookbook` reuses the four temporary lifestyle images. Gaps: dedicated brand-story/craft photography (pending verified story), a fuller lookbook (more than four edits), and empty-state imagery for bag/wishlist (currently typographic by design).
