# Photography Replacement Backlog

This log tracks every temporary, derived, or deferred campaign photograph across the storefront so final production photography can be supplied cleanly without blocking frontend development.

---

## 1. Deferred Opening Animation HD Photography (Slots 06 & 07)

Status: **DEFERRED** (2026-12-10). Existing opening animation (`components/intro/`), fallback manifest (`config/openingExperience.js`), and locked hero videos (`hero-campaign-desktop.mp4`, `hero-campaign-mobile.mp4`) are preserved untouched. Under no circumstances are lower-resolution images upscaled or substituted as native HD assets.

| Slot / Target Path (`frontend/client/src/assets/intro/`) | Aspect Ratio     | Required Minimum (Preferred)            | Target Weight (WebP) | Current Fallback Used                                           | Creative Direction                                                                                                                                                                     |
| -------------------------------------------------------- | ---------------- | --------------------------------------- | -------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intro-06.webp`                                          | `16:9` landscape | `2560 × 1440` (`3840 × 2160` preferred) | `~200–700 KB`        | `lifestyle/lifestyle-earring-edit.webp` (`756 × 1008`)          | Sophisticated female model wearing champagne gold and diamond jewellery in draped warm ivory silk, natural skin texture, subject in central ~70% to stay sharp under `1.3×` zoom       |
| `intro-06-mobile.webp`                                   | `9:16` portrait  | `1440 × 2560`                           | `~200–350 KB`        | Same slot portrait fallback                                     | Dedicated portrait composition matching `intro-06.webp` styling (not a cropped landscape frame)                                                                                        |
| `intro-07.webp`                                          | `16:9` landscape | `2560 × 1440` (`3840 × 2160` preferred) | `~200–700 KB`        | `images/hero-campaign-video-desktop-poster.webp` (`1280 × 720`) | Signature champagne gold & diamond jewellery against luminous ivory silk, arranged toward outer areas with calm light ivory negative space at centre behind the black `SIGMA` wordmark |
| `intro-07-mobile.webp`                                   | `9:16` portrait  | `1440 × 2560`                           | `~200–350 KB`        | `images/hero-campaign-video-mobile-poster.webp` (`540 × 960`)   | Dedicated mobile portrait composition matching `intro-07.webp`, preserving calm central negative space behind the wordmark                                                             |

**Observed Generation Limitations (2026-12-10):**

- Live invocation of `image-generator` (`gemini-nano-banana-3`) returned:
  `HTTP 503 UNAVAILABLE: No capacity available for model gemini-nano-banana-3 on the server` (following prior `HTTP 429 RESOURCE_EXHAUSTED` quota limits).
- Even when capacity is available, the model's maximum native output resolution observed in this session is `1344 × 756` (`16:9`) and `756 × 1344` (`9:16`), which is ~`1.9×–2.86×` below the required `2560 × 1440` / `3840 × 2160` / `1440 × 2560` native campaign targets for the opening `1.3×` zoom sequence.
- Production replacement requires studio/editorial 4K camera deliverables or an authorized native `>= 2560 × 1440` / `1440 × 2560` source.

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
