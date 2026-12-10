# Opening experience photography — replacement manifest (for Antigravity)

Drop the final photographs here with exactly these names. Nothing else needs to change: the files
are discovered by `import.meta.glob` in `src/config/openingExperience.js`. Until a file exists, its
slot shows the TEMPORARY fallback listed below (existing homepage photography).

| Order | File (required) | Optional portrait crop | Subject                                                         | Temporary fallback now                    |
| ----- | --------------- | ---------------------- | --------------------------------------------------------------- | ----------------------------------------- |
| 1     | `intro-01.webp` | `intro-01-mobile.webp` | Diamond macro                                                   | `gifting/gifting-temporary-campaign.webp` |
| 2     | `intro-02.webp` | `intro-02-mobile.webp` | Sculptural gold ring                                            | `editorial/rings.webp`                    |
| 3     | `intro-03.webp` | `intro-03-mobile.webp` | Premium earrings                                                | `editorial/earrings.webp`                 |
| 4     | `intro-04.webp` | `intro-04-mobile.webp` | Fine jewellery necklace                                         | `editorial/necklaces.webp`                |
| 5     | `intro-05.webp` | `intro-05-mobile.webp` | Elegant bracelet                                                | `editorial/bracelets.webp`                |
| 6     | `intro-06.webp` | `intro-06-mobile.webp` | Jewellery lifestyle portrait                                    | `lifestyle/lifestyle-earring-edit.webp`   |
| 7     | `intro-07.webp` | `intro-07-mobile.webp` | Signature campaign photograph (backdrop for the black wordmark) | hero video posters (desktop / mobile)     |

**Format and size**

- WebP (AVIF also acceptable if the config import is adjusted), sRGB, no text or watermarks.
- Desktop file: **16:9 landscape, 1920 × 1080**. The images fill the viewport inset by 1.25–3rem
  and are then scaled to 1.3×, so keep the subject within the central ~70% of the frame.
- Portrait crop (optional, used below 768px and on portrait tablets): **9:16, 1080 × 1920**.
- Target **60–120 KB per file**, **≤ 1 MB for all seven** (desktop set).
- Image 7 holds the large **black (#000)** wordmark over its centre, then slides off to the left
  as one frame with it. There is no glow or overlay behind the letters: the photograph itself must
  provide a light, calm centre (warm ivory / champagne negative space).

**Focal points** are set per slot in `src/config/openingExperience.js` (`focal.desktop` /
`focal.mobile`, CSS `object-position`). Adjust them there if a final crop needs it.

## Slots 06 and 07 — supplied photography (status 2026-12-10)

Installed from the owner's Gemini-generated campaign images. Desktop and mobile were identified by
content and orientation. Masters were converted to WebP at quality 88 (method 6) at native size:
not resized, sharpened or upscaled. Quality 88 was picked by side-by-side 2× crops of diamonds,
skin and satin (q82 smeared the skin grain; q88–90 matched the PNG; PSNR ≈ 40 dB).

| File                   | Content                                 | Source (as supplied)        | Installed               | Meets 2560×1440 / 1440×2560?     |
| ---------------------- | --------------------------------------- | --------------------------- | ----------------------- | -------------------------------- |
| `intro-06.webp`        | Model, ivory satin dress, gold earrings | 2000 × 1125 WebP, 156 KB \* | 2000 × 1125, 156 KB     | **No: 78% of the minimum width** |
| `intro-06-mobile.webp` | Model, off-shoulder dress, gold collar  | 1530 × 2720 PNG, 7.0 MB     | 1530 × 2720 q88, 317 KB | Yes                              |
| `intro-07.webp`        | Gold & diamond flat-lay on ivory satin  | 2720 × 1530 PNG, 7.9 MB     | 2720 × 1530 q88, 568 KB | Yes                              |
| `intro-07-mobile.webp` | Gold & diamond flat-lay, portrait       | 1530 × 2720 PNG, 8.5 MB     | 1530 × 2720 q88, 716 KB | Yes                              |

\* No full-resolution master of the desktop slot 06 image was found (only a chat attachment,
already WebP-compressed at 2000 × 1125). It is installed byte-for-byte, not re-encoded. **Open
item:** replace it with the original PNG (expected 2720 × 1530) using the same name. At maximum
zoom it is magnified 1.19× on a 1920 × 1080 @1× screen and 1.88× on 1440 × 900 @2×; it is
acceptable but visibly softer than slot 07 on retina desktops.

Measured magnification at maximum zoom (device px per source px; above 1 = browser upscaling):
slot 07 desktop 0.87× at 1920 @1×, 1.38× at 1440 @2×; mobile slots 1.15× at 390 × 844 @3×.

Payload: slots 06+07 add 724 KB (desktop set) or 1,035 KB (mobile set). The full opening is
1.15 MB desktop and 1.70 MB mobile. Photographs are decoded before the sequence starts
(`whenImagesReady`, capped at 1.2 s). On a Fast-4G profile with 4× CPU the sequence started at
≈ 2.1 s and `intro-07-mobile` finished at ≈ 3.2 s, well before its reveal at ≈ 9.9 s. Much slower
networks could still reach that reveal before the file arrives.

The black wordmark reads clearly on both slot 07 photographs throughout the rise and hold, so the
temporary ivory glow (`.wash`) was removed. If a slot 07 file fails to load, the temporary dark
video poster returns behind the black wordmark with low contrast. That is a degraded fallback.
