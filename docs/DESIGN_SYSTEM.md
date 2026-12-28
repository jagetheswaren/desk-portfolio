# Design System — Desk Portfolio V3.1

Single-source tokens live in `src/styles/theme.css` (global archival paper/cutting-mat palette & motion curves) and `src/styles/themes.css` (per-route editorial registers).

## 1. Per-Route Colour Registers (WCAG AA Verified ≥ 4.5:1)

| Theme | Surface | Elevated | Ink | Muted | Accent | Role |
| --- | --- | --- | --- | --- | --- | --- |
| **`home` (`/`)** | `#F4F1EA` | `#EBE6DA` | `#0B0B0F` | `#3D3D46` | `#1F4FD8` (Mat Blue) / `#C8F169` (Hero Tear Band) | Archival paper desk |
| **`work` (`/work`)** | `#0E0E10` | `#161619` | `#EDEDEA` | `#A6A6AE` | `#E8623D` (Signal Vermilion — `5.74:1` on `#0E0E10` & `#0E0E10` ink) | Swiss Brutalist Contact Sheet |
| **`about` (`/about`)** | `#F6F0E4` | `#FBF7EF` | `#1B1917` | `#4B463E` | `#2E5A4C` (Forest Ink — `7.50:1` with `#FBFAF7`) | Warm Magazine Spread |
| **`contact` (`/contact`)** | `#F2F0EC` | `#FFFFFF` | `#111111` | `#494845` | `#1F4FD8` (Fountain Blue — `6.35:1` with `#FBFAF7`) | Executive Stationery |

## 2. Physical Materials (Three.js PBR Calibration)

| Object | Roughness | Metalness | Clearcoat | Key Detail |
| --- | :---: | :---: | :---: | --- |
| **Matte Laminated PVC Badge** | `0.42` | `0.03` | `0.28` (`0.42` clearcoatRoughness) | `1024×1600` canvas artwork, micro-grain + faint hairline wear, genuine `Shape.holes` punched slot |
| **Woven Polyester Lanyard (~20 mm)** | `0.88` | `0.02` | — | Procedural twill weave color + bump map, edge hem stitching, box-stitch fold above crimp |
| **Brushed Steel Crimp / D-Ring / Swivel Lobster Hook** | `0.22` | `0.92` | — | Procedural anisotropic micro-scratch roughness, real latch arm + pivot collar |
| **Matte Kraft Cardstock** | `0.92` | `0.0` | — | Opaque `ambientCG Paper004` multiplied over warm manila base (zero text bleed) |
| **Archival Cotton Paper** | `0.88` | `0.0` | — | `ambientCG Paper003` + seeded cotton-fiber tear strip |
| **Scanner Glass & Aluminum Carriage** | `0.12` / `0.25` | `0.0` / `0.88` | — | Diagonal glass specular gradient + brushed carriage rail beneath light bar |

## 3. Lighting & Shadows
- Primary key: upper-left warm studio light (`#FFF9EE`, intensity `1.4`).
- Subtle fill: lower-right cool desk bounce (`#CBD8FF`, intensity `0.45`).
- Local `<Environment resolution={64} frames={1}>` with `<Lightformer>` panels — zero external HDRI CDN fetches.
- Height-reactive shadows: paper sheets and badge cast softer, offset directional shadows matching height above the cutting mat.

## 4. Motion Language (`src/lib/motion/presets.ts`)
- **Paper:** light & slow — `ease: [0.22, 1, 0.36, 1]`, `scrub: 1–1.2`, gentle rotation drift (`±2–6°`).
- **Plastic (Badge, Keycaps, Stickers):** crisp & springy — `stiffness: 520, damping: 28, mass: 0.8` (`back.out(1.6)`).
- **Metal (Folder Hinge, Scanner Bar):** firm & controlled — `power3.inOut`.
- **Accessibility:** global `<MotionConfig reducedMotion="user">` + `useReducedMotion()` hook skips scroll pins, scramble ticks, and physics drops cleanly.

## 5. Spacing & Layout Discipline
- Fluid viewport padding: `px-5 sm:px-8 lg:px-12`
- Maximum editorial measure: `54–62ch` prose, `1160–1380px` page containers
- Touch targets: `>= 44×44px` on mobile for all controls
- Zero glassmorphism (`backdrop-filter`), zero purple/cyan neon gradients, zero emoji icons, zero looping idle floaters.
