# Reference Image & Asset Swap Workflow

Use this guide whenever you want to replace portraits, hardware photography, or project screenshots **without breaking aspect ratios, crop anchors, or responsive `srcset` sets**.

## 1. Portraits (`/public/assets/portraits/`)
- **Raw masters** live in `public/assets/portraits/raw/` (keep full resolution; excluded from runtime bundles if unused).
- **Optimized responsive derivatives** live in `public/assets/portraits/` as `{slug}-{width}.webp` (`640`, `1280` px wide) and are imported exclusively via `src/data/assets.ts`.
- **Target aspect ratios**:
  - `about-editorial`: **`3:4` vertical** (`object-cover object-top` keeps eyes and glasses framed cleanly at every breakpoint).
  - `work-mono`: **`4:5` vertical** (`object-cover object-top`, neutral monochrome studio backdrop `#111113`).
- To regenerate derivatives after dropping a new raw PNG/JPG:
  ```bash
  node scripts/optimize-images.mjs
  ```

## 2. Hardware / Desk Setup Imagery (`/public/assets/hardware/`)
- **Target aspect ratio**: **`16:9` landscape**, overhead or 35° angle with diffused upper-left light matching the desk palette.
- Outputs: `desk-setup-640.webp`, `desk-setup-1280.webp`, `desk-setup-1920.webp`.

## 3. Project Screenshots (`/projects/:slug` & `/work`)
- Automatically fetched from each repository's `README.md` via:
  ```bash
  npm run fetch-projects
  ```
- To override a screenshot manually with a local image, drop it under `public/assets/projects/<slug>.webp` (`16:10` recommended) and set `screenshotUrl: '/assets/projects/<slug>.webp'` inside `src/data/projects.ts`.

## 4. 3D Models & Lanyard Textures
- Drop `.glb` models into `tmp_models/` and run `npm run optimize-models` (Draco compression + 1024px WebP texture cap into `public/models/`).
- Only the **decoder** files live in `public/draco/` (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`).
