# Asset Credits & Licenses Index

Full canonical attributions live in [`public/CREDITS.md`](../public/CREDITS.md) and [`docs/ASSET_MANIFEST.md`](./ASSET_MANIFEST.md).

## Active V3.3 3D Assets Summary

| Asset | Local Path | Creator / Source | License | Size | Used In |
| --- | --- | --- | --- | :---: | --- |
| Procedural Studio Headphones | `src/three/StudioHeadphones3D.tsx` | Original (Three.js + R3F) | CC0 / Original | `~3.6 KB` JS | `/` Scene 3 desk |
| Procedural PVC ID Badge & Woven Lanyard | `src/three/LanyardCard.tsx` | Original (Three.js + R3F + Rapier) | CC0 / Original | Procedural | `/` Scene 3 desk |
| Dark Mechanical Keyboard | `public/models/mechanical-keyboard.glb` | vinish.dev | CC BY 4.0 | `101.1 KB` | `/` Scene 3 (`Cable_Braid` hidden) |
| Wireless Mouse | `public/models/wireless-mouse.glb` | vinish.dev | CC BY 4.0 | `35.7 KB` | `/` Scene 3 desk |
| Modern Smartphone | `public/models/modern-smartphone.glb` | mint.gg | CC0 1.0 | `102.9 KB` | `/` Scene 3 desk |
| Ballpoint Pen | `public/models/ballpoint-pen.glb` | mint.gg | CC0 1.0 | `112.9 KB` | `/` Scene 3 desk |
| Reserve Props (`compact-keyboard`, `desk-mat`, `open-laptop-computer`, `stapler`, `binder-clip`) | `public/models/*.glb` | vinish.dev / mint.gg | CC BY 4.0 / CC0 1.0 | `472.3 KB` | Reserve archive |

## Archived Assets (Excluded from Production `dist/`)
- `docs/archive/models/white-wireless-headphones.glb` (`149.7 KB`, CC0 `mint.gg`) — replaced by `StudioHeadphones3D.tsx` due to baked straight stem in merged mesh.
- `docs/archive/previews/hero-portrait-v4-preview.jpg` (`499 KB`) — Nano Banana preview pending user approval (live `hero-portrait-clean.webp` untouched).
- `docs/archive/previews/portrait-og-v4-preview.jpg` (`514 KB`) — Nano Banana 16:9 dark banner preview pending user approval (live `og-image.jpg` untouched).
- `docs/archive/audio/*.mp3` — superseded by zero-dependency procedural `src/lib/audio/SoundEngine.ts`.
