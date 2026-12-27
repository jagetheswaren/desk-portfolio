# Design Reading of Reference Images

This document records a direct visual reading of the reference and provided images in `/public/images` before UI implementation begins.

## 1. `ref-hero.jpg` (Scene 2 — Hero mood reference, never shown on site)
- **Surface & texture**: Light crumpled white/off-white paper filling the upper ~75% of the frame with subtle diagonal crease shadows and bright highlights across folds.
- **Torn bottom edge**: A horizontal hand-torn ragged edge exposing a solid bright lime-green lower band (`#b7e02e` family in the reference; mapped to `--accent-hero` in `theme.css`). The white tear lip shows a thin lighter fiber border casting a soft shadow onto the layer below.
- **Typography**: Huge, ultra-heavy black grotesque letters spelling `PORTFOLIO`, each letter rotated and shifted vertically onto a chaotic bouncing baseline (`T` high, `O` low, `L` medium, `I` lower, etc.). Small supporting text sits cleanly off to the sides — name on the left, compact stacked role list on the right.
- **Portrait**: Centered cut-out portrait rising from the bottom edge, overlapping the bottom of the giant `PORTFOLIO` letters so the word wraps behind the person's head and shoulders.
- **Takeaway (without copying)**: Keep the crumpled paper material, the ragged torn bottom transition, the bouncing ultra-heavy grotesque letterform treatment, and the quiet side labels. Skip the floating blurred purple asterisks shown in the reference (they break our no-AI-slop rule).

## 2. `ref-desk.jpg` (Scene 3 — Desk mood reference, never shown on site)
- **Surface**: Deep matte cobalt-blue self-healing cutting mat with crisp thin white grid squares, heavier major grid lines, and white printed ruler ticks along the perimeter edges. Soft directional light enters from the upper left, with gentle vignette darkening toward the edges.
- **Layout & objects**: Flat-lay top-down overhead composition. Every object sits at a slight imperfect rotation (`-6°` to `+6°`) with realistic directional contact shadows:
  - Hanging laminated **ID card** at the top-left with a metal clip and short lanyard strap.
  - **Manila kraft file folder** center-right with a contrasting colored tab label, slightly tucked beneath a white **sheet of paper** holding the About bio.
  - **Clipboard / paper slip** pinned vertically below with a subtle clip shadow.
  - **Smartphone** tilted along the mid-left edge.
  - **White wireless mouse** angled near the lower left.
  - **Over-ear headphones** curving in from the right edge.
  - **Mechanical keyboard** tilted along the bottom right with one accent keycap (`ESC`).
  - **Sticky note with QR code** pinned with a blue thumbtack.
  - **Torn white tape/paper strip** reading a label, positioned above clustered **die-cut software stickers** (slightly overlapping, varied tilts).
  - **Bottom-left ruled paper strip** held with a metal paperclip containing contact info.
- **Takeaway (without copying)**: Authentic tactile desk layering, subtle imperfections, grounded contact shadows, real die-cut stickers, and crisp typographic contrast between Display serif (headings), Body sans, and Mono labels.

## 3. `ref-id-1.png` & `ref-id-2.jpg` (ID Card style references)
- **`ref-id-1.png`**: Stacked two-card lanyard composition — a light vertical photo badge sitting at a slight counter-angle over a dark angled backing card with graphic accents, metal lobster clasp and punched slot.
- **`ref-id-2.jpg`**: High-contrast black vertical badge with oversized bold cropped display lettering running along the left edge, punchy accent color (yellow in ref), dramatic monochrome portrait, clean horizontal divider rule, name + role at bottom, and matching lanyard strap with grommet.

*Note: `ref-id-3.jpg` was not included in the uploaded batch; only `ref-id-1.png` and `ref-id-2.jpg` were provided.*

## 4. Provided Production Images in `/public/images`
- **`hero-portrait.png`** (`1500×2000`, `Format32bppArgb`, 3,017.7 KB): Confirmed transparent background (top-left pixel alpha = 0). Ready for Scene 2 hero with a CSS/SVG white die-cut sticker outline. Note: we should keep an eye on file weight during Phase 1/Phase 7 optimization (we can optionally convert to WebP or optimize losslessly only if approved).
- **`portrait-dark.jpg`** (`410×512`, 22.5 KB): Chest-up studio portrait on a dark navy/blue gradient background. Used for Open Graph image (`og:image`) and optional About photo.
- **`id-front.jpg`** (`832×1248`, 74.2 KB): Black/off-white/cobalt-blue ID badge featuring giant cropped `JK` lettering, monochrome portrait of Jagetheswaren K., `"Jagetheswaren K."`, `"Software Developer"`, and barcode. Note: the source image includes the black studio backdrop, attached lanyard clasp, and a small Gemini sparkle icon in the lower-right corner — in Phase 3 we will crop cleanly to the card rectangle for the 3D card front texture (or ask the user if they prefer a clean card-only export).
- **`id-back.jpg`** (`832×1248`, 58.1 KB): Matching back face with the blank off-white rounded-square QR slot, `"Scan to connect"`, and four empty white-outlined rounded-square icon slots. Ready to have a real 360×360 QR code and Simple Icons links composited over the card face in code.
- **Missing files to request before later phases**:
  - `public/images/resume.pdf` (needed for Scene 6 resume scanner & download button)
  - `public/images/ref-id-3.jpg` (optional third reference image mentioned in prompt)
