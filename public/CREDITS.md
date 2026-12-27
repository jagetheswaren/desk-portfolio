# Asset Credits & Licenses

All third-party 3D models, textures, icons, and audio clips stored in `/public` are tracked here with their exact source and license.

## 3D Models (`/public/models`, Draco-compressed + 1024px WebP via `@gltf-transform/cli`)
| File | Size | Source | License |
| --- | --- | --- | --- |
| `mechanical-keyboard.glb` | 101.1 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev) |
| `compact-keyboard.glb` | 54.9 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev) |
| `wireless-mouse.glb` | 35.7 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev) |
| `desk-mat.glb` | 24.5 KB | https://vinish.dev/free-3d-models/keyboards-and-mice | CC BY 4.0 (credit: vinish.dev) |
| `open-laptop-computer.glb` | 143.5 KB | https://mint.gg/free-3d-models/download/open-laptop-computer.glb | CC0 1.0 Universal |
| `white-wireless-headphones.glb` | 149.7 KB | https://mint.gg/free-3d-models/download/white-wireless-headphones.glb | CC0 1.0 Universal |
| `modern-smartphone.glb` | 102.9 KB | https://mint.gg/free-3d-models/download/modern-smartphone.glb | CC0 1.0 Universal |
| `stapler.glb` | 117.8 KB | https://mint.gg/free-3d-models/download/stapler.glb | CC0 1.0 Universal |
| `ballpoint-pen.glb` | 112.9 KB | https://mint.gg/free-3d-models/download/ballpoint-pen.glb | CC0 1.0 Universal |
| `binder-clip.glb` | 131.6 KB | https://mint.gg/free-3d-models/download/binder-clip.glb | CC0 1.0 Universal |

*Total 3D models payload: ~974.6 KB (compressed down from ~9.3 MB).*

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

*Note: Vecteezy downloads were skipped because Vecteezy requires interactive browser sessions/attribution checks; ambientCG PBR scans (`Paper003` & `Paper004`) provide cleaner CC0 tiled textures with matching normal & roughness maps.*

## Icons & Tech Logos (`/public/icons`)
- **Simple Icons** (`simple-icons@14.5.0`, CC0 1.0): `github.svg`, `instagram.svg`, `x.svg`, `gmail.svg`, `python.svg`, `typescript.svg`, `react.svg`, `nodedotjs.svg`, `threedotjs.svg`, `git.svg`, `javascript.svg`, `tailwindcss.svg`, `vite.svg`, `docker.svg`, `postgresql.svg`
- **Devicon** (`https://devicon.dev`, MIT License): `linkedin.svg` (monochrome plain mark — `simple-icons` v14 dropped LinkedIn), plus full-color sticker marks: `python-color.svg`, `typescript-color.svg`, `react-color.svg`, `nodejs-color.svg`, `threejs-color.svg`, `git-color.svg`, `javascript-color.svg`, `docker-color.svg`, `postgresql-color.svg`, `vscode-color.svg`, `pytorch-color.svg`, `fastapi-color.svg`

## Audio Foley (`/public/audio`, 64 kbps mono MP3)
| File | Size | Source | License |
| --- | --- | --- | --- |
| `click.mp3` | 1.3 KB | Synthesized locally (mechanical key switch transient) | CC0 / Original |
| `peel.mp3` | 2.7 KB | Synthesized locally (sticky-note adhesive crackle) | CC0 / Original |
| `rustle.mp3` | 4.3 KB | Synthesized locally (band-passed paper brush) | CC0 / Original |
| `scanner.mp3` | 8.0 KB | Synthesized locally (stepper motor hum & carriage sweep) | CC0 / Original |
| `stamp.mp3` | 1.9 KB | Synthesized locally (rubber ink stamp thud) | CC0 / Original |
| `tear.mp3` | 5.3 KB | Synthesized locally (modulated noise rip) | CC0 / Original |

*Total audio payload: 23.5 KB. You can drop in recorded CC0 WAV/MP3 replacements under the same filenames anytime.*

## User-Provided Assets (`/public/images`)
- `hero-portrait.png` — Provided by Jagetheswaren K. (1500×2000 transparent PNG, 3,017.7 KB)
- `hero-portrait-clean.webp` — Derived crop from `hero-portrait.png` removing baked white edge border and bottom-right corner mark (960×1316 alpha WebP, 67.4 KB; original untouched)
- `portrait-dark.jpg` — Provided by Jagetheswaren K. (410×512 JPG, 22.5 KB)
- `og-image.jpg` — Derived 1200×630 Open Graph share card composited from `portrait-dark.jpg` (82.8 KB)
- `id-front.jpg` — Provided by Jagetheswaren K. (832×1248 JPG, 74.2 KB)
- `id-back.jpg` — Provided by Jagetheswaren K. (832×1248 JPG, 58.1 KB)
- `id-front-card.webp` — Derived rounded-corner card crop from `id-front.jpg` (720px wide alpha WebP, 36.2 KB; original untouched)
- `id-back-card.webp` — Derived rounded-corner card crop from `id-back.jpg` (720px wide alpha WebP, 21.6 KB; original untouched)
- `/public/draco/*` — Three.js Draco glTF decoder (Apache 2.0, copied locally from `three` npm package)
- `ref-desk.jpg` — Style reference only (never rendered on site)
- `ref-hero.jpg` — Style reference only (never rendered on site)
- `ref-id-1.png` — Style reference only (never rendered on site)
- `ref-id-2.jpg` — Style reference only (never rendered on site)

## Fonts (self-hosted via `@fontsource`, SIL Open Font License 1.1)
- Fraunces (700, 900)
- Archivo Black (400)
- Inter (400, 500)
- JetBrains Mono (400, 500, 700)
