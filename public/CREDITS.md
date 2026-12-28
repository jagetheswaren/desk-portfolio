# Asset Credits & Licenses

All third-party 3D models, textures, icons, portraits, and fonts bundled locally in `/public` are tracked here alongside [`docs/ASSET_MANIFEST.md`](../docs/ASSET_MANIFEST.md). Zero external CDNs or login-gated services are used at runtime.

## 3D Models (`/public/models`, Draco-compressed + 1024px WebP via `@gltf-transform/cli`)
| File | Size | Source | License |
| --- | --- | --- | --- |
| `mechanical-keyboard.glb` | 101.1 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev; `Cable_Braid` stub primitive hidden in `DeskProps3D.tsx`) |
| `compact-keyboard.glb` | 54.9 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev; reserve) |
| `wireless-mouse.glb` | 35.7 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev) |
| `desk-mat.glb` | 24.5 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev; reserve) |
| `open-laptop-computer.glb` | 143.5 KB | https://mint.gg/free-3d-models/download/open-laptop-computer.glb | CC0 1.0 Universal (reserve) |
| `modern-smartphone.glb` | 102.9 KB | https://mint.gg/free-3d-models/download/modern-smartphone.glb | CC0 1.0 Universal |
| `stapler.glb` | 117.8 KB | https://mint.gg/free-3d-models/download/stapler.glb | CC0 1.0 Universal (reserve) |
| `ballpoint-pen.glb` | 112.9 KB | https://mint.gg/free-3d-models/download/ballpoint-pen.glb | CC0 1.0 Universal |
| `binder-clip.glb` | 131.6 KB | https://mint.gg/free-3d-models/download/binder-clip.glb | CC0 1.0 Universal (reserve) |
| `StudioHeadphones3D.tsx` | procedural (`~3.6 KB` JS) | Original Three.js + R3F geometry (`src/three/StudioHeadphones3D.tsx`) | CC0 / Original |

*Note: defective `white-wireless-headphones.glb` (merged straight stem) is archived in `docs/archive/models/` and excluded from `dist/`. Active `public/models/` total payload: ~824.9 KB.*

## Paper Textures (`/public/textures`)
| File | Size | Source | License |
| --- | --- | --- | --- |
| `paper-crumpled-color.jpg` | 16.9 KB | https://ambientcg.com/view?id=Paper003 | CC0 1.0 Universal |
| `paper-crumpled-normal.jpg` | 28.6 KB | https://ambientcg.com/view?id=Paper003 | CC0 1.0 Universal |
| `paper-crumpled-roughness.jpg` | 17.6 KB | https://ambientcg.com/view?id=Paper003 | CC0 1.0 Universal |
| `paper-kraft-color.jpg` | 184.1 KB | https://ambientcg.com/view?id=Paper004 | CC0 1.0 Universal |
| `paper-kraft-normal.jpg` | 214.7 KB | https://ambientcg.com/view?id=Paper004 | CC0 1.0 Universal |
| `torn-edge-bottom.png` | 25.9 KB | Generated locally (seeded procedural cotton-fiber tear edge, 1920×200 PNG) | CC0 / Original |
| `torn-edge-slip.png` | 3.2 KB | Generated locally (seeded procedural slip top edge, 800×64 PNG) | CC0 / Original |

## Icons & Tech Logos (`/public/icons`)
- **Simple Icons** (`simple-icons@14.5.0`, CC0 1.0, devDependency): `github.svg`, `instagram.svg`, `x.svg`, `gmail.svg`, `python.svg`, `typescript.svg`, `react.svg`, `nodedotjs.svg`, `threedotjs.svg`, `git.svg`, `javascript.svg`, `tailwindcss.svg`, `vite.svg`, `docker.svg`, `postgresql.svg`
- **Devicon** (`https://devicon.dev`, MIT License): `linkedin.svg` (monochrome plain mark — `simple-icons` v14 dropped LinkedIn), plus full-color sticker marks: `python-color.svg`, `typescript-color.svg`, `react-color.svg`, `nodejs-color.svg`, `threejs-color.svg`, `git-color.svg`, `javascript-color.svg`, `docker-color.svg`, `postgresql-color.svg`, `vscode-color.svg`, `pytorch-color.svg`, `fastapi-color.svg`

## Audio (Procedural Web Audio API — Zero MP3 Bundle)
- All UI sounds (`click`, `hoverTick`, `copyChime`, `modalOpen`, `badgeSwish`, `rustle`, `peel`, `tear`, `stamp`, `scanner`) are synthesized procedurally at runtime by `src/lib/audio/SoundEngine.ts`.
- Muted by default on first visit; toggle preference persists in `localStorage` (`jk-sound-muted`).
- Legacy V1/V2 Foley MP3 files are archived in `docs/archive/audio/` and omitted from production builds.

## Portraits & Hardware Photography (`/public/images`, `/public/assets`)
- `public/images/hero-portrait-clean.webp` — Derived cutout WebP from `docs/archive/hero-portrait.png` (960×1316 alpha WebP, 67.4 KB).
- `public/images/id-portrait-clean.webp` — Pure resize (zero AI edits) from user-provided `1122×1402` studio portrait (`720×900` WebP, 45.9 KB), rendered in grayscale inside the procedural `1024×1630` 3D PVC ID badge.
- `public/images/portrait-dark.jpg` — User-provided studio portrait (410×512 JPG, 22.5 KB).
- `public/images/og-image.jpg` — Derived 1200×630 Open Graph share card composited from `portrait-dark.jpg` (82.8 KB).
- `public/images/id-front-card.webp` — Derived rounded-corner card crop from `docs/archive/id-front.jpg` (36.2 KB).
- `public/images/id-back-card.webp` — Derived rounded-corner card crop from `docs/archive/id-back.jpg` (21.6 KB).
- `public/assets/portraits/about-editorial-{640,1280}.webp` — Generated editorial studio portrait derivatives (full master in `docs/archive/raw/`). See `docs/ASSET_MANIFEST.md`.
- `public/assets/portraits/work-mono-{640,1280}.webp` — Generated monochrome editorial portrait derivatives (full master in `docs/archive/raw/`). See `docs/ASSET_MANIFEST.md`.
- `public/assets/hardware/desk-setup-{640,1280,1920}.webp` — Generated hardware desk flat-lay photography derivatives (full master in `docs/archive/raw/`). See `docs/ASSET_MANIFEST.md`.
- Archived originals & style references (`hero-portrait.png`, `id-front.jpg`, `id-back.jpg`, `ref-*.jpg`, `draco_encoder.js`) live untouched in `docs/archive/` and are excluded from `dist/`.
- `public/draco/*` — Three.js Draco glTF decoder (Apache 2.0, copied locally from `three` npm package).

## Fonts (self-hosted via `@fontsource`, SIL Open Font License 1.1)
- Fraunces (700, 900)
- Archivo Black (400)
- Inter (400, 500)
- JetBrains Mono (400, 500, 700)
- Space Grotesk (500, 700)
- IBM Plex Mono (400, 500)
