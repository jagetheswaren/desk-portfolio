# Asset Manifest (V3)

Every runtime asset lives locally inside `/public` (zero third-party CDN dependencies or login walls). Raw masters and style references are preserved outside `dist/` in `/docs/archive/`.

## Generated Editorial Portraits & Hardware (Nano Banana)
| File | Dimensions / Set | Source / License | Target Component |
| --- | --- | --- | --- |
| `public/assets/portraits/about-editorial-{640,1280}.webp` | 3:4 vertical (`26.5 / 47.9 KB`) | Nano Banana from `portrait-dark.jpg` (user likeness) | `/about` magazine hero spread |
| `public/assets/portraits/work-mono-{640,1280}.webp` | 3:4 monochrome (`24.9 / 51.3 KB`) | Nano Banana from `portrait-dark.jpg` (user likeness) | `/work` archive header masthead |
| `public/assets/hardware/desk-setup-{640,1280,1920}.webp` | 16:9 landscape (`37.5 / 153.7 / 185.2 KB`) | Nano Banana editorial product shot (original) | `/about` workspace hardware spread |

*(Raw masters preserved in `docs/archive/raw/`.)*

## User-Provided Production Images (`/public/images`)
- `hero-portrait-clean.webp` (`67.4 KB`, alpha cutout) — Scene 2 `/` hero portrait
- `id-front-card.webp` (`36.2 KB`) & `id-back-card.webp` (`21.6 KB`) — 3D Rapier lanyard badge
- `portrait-dark.jpg` (`22.5 KB`) & `og-image.jpg` (`82.8 KB`, `1200×630`) — OG / social card

*(Originals & reference images archived untouched in `docs/archive/`.)*

## 3D GLB Models (`/public/models`, 10 files, `974.7 KB` total)
- `vinish.dev` (CC BY 4.0): `mechanical-keyboard.glb`, `compact-keyboard.glb`, `wireless-mouse.glb`, `desk-mat.glb`
- `mint.gg` (CC0 1.0): `open-laptop-computer.glb`, `white-wireless-headphones.glb`, `modern-smartphone.glb`, `stapler.glb`, `ballpoint-pen.glb`, `binder-clip.glb`
- Decoder: `public/draco/{draco_decoder.js,draco_decoder.wasm,draco_wasm_wrapper.js}` (Apache 2.0, Three.js local copy; unused encoder archived in `docs/archive/`).

## Paper Textures (`/public/textures`, `491.0 KB` total)
- `ambientCG` `Paper003` & `Paper004` (CC0 1.0) + local procedural `torn-edge-bottom.png`, `torn-edge-slip.png`.

## Icons & Self-Hosted Webfonts
- 15 monochrome Simple Icons (build-time `devDependencies`, CC0 1.0) + 13 Devicon SVGs (MIT) in `/public/icons/`.
- `@fontsource`: **Fraunces** (700/900), **Archivo Black** (400), **Space Grotesk** (500/700), **Inter** (400/500), **JetBrains Mono** (400/500/700), **IBM Plex Mono** (400/500) — SIL OFL 1.1.

## Audio
- **Zero runtime audio downloads**: procedural Web Audio API synthesizer in `src/lib/audio/SoundEngine.ts` (`hoverTick`, `click`, `copyChime`, `modalOpen`, `badgeSwish`, `rustle`, `peel`, `tear`, `stamp`, `scanner`).
