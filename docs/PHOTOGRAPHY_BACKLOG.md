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
