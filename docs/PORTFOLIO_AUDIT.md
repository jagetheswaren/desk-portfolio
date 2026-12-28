# Phase 00 — Complete Portfolio Discovery & Visual Audit

**Date:** 2026-12-28  
**Repository:** `c:\Users\jaget\Desktop\pofi` (`https://github.com/jagetheswaren/desk-portfolio`, branch `main`, HEAD `4b302e8`)  
**Audited build:** `http://localhost:4173/` (`vite preview` of current production `dist/`)  
**Status:** **Gate A — Discovery complete. No source code modified pending approval.**

---

## 1. Current Architecture & Stack

- **Framework & Build:** Vite `6.0.7`, React `18.3.1`, TypeScript `5.7.2` (strict mode, `noUnusedLocals`), Tailwind CSS `4.0.0` (`@tailwindcss/vite`)
- **Routing:** `react-router-dom` `6.28.0` — routes: `/`, `/work`, `/about`, `/contact`, `/projects/:slug`, `*` (404)
- **3D & Physics:** `three` `0.170.0`, `@react-three/fiber` `8.17.10`, `@react-three/drei` `9.120.4`, `@react-three/rapier` `1.5.0`, local Draco WASM decoder in `public/draco/`
- **Motion & Scroll:** `gsap` `3.12.7` (`ScrollTrigger` + `MotionPathPlugin`) + `lenis` `1.1.20` (single ticker in `src/app/providers.tsx`), `framer-motion` `11.15.0`
- **Audio & Utilities:** Zero-dependency procedural Web Audio synthesizer (`src/lib/audio/SoundEngine.ts`), `qrcode` `1.5.4`, `zod` `4.6.7`, client-side `.vcf` generator (`src/utils/vcard.ts`), vendored React Bits primitives (`src/components/react-bits/`)
- **Self-Hosted Fonts (`@fontsource`):** Fraunces, Archivo Black, Space Grotesk, Inter, JetBrains Mono, IBM Plex Mono
- **Backend:** None required — zero-login static SPA deployed via `vercel.json` + GitHub API build-time sync (`scripts/fetch-projects.mjs`).
- **Git State:** Clean working tree at `4b302e8`.

---

## 2. Installed Anti-Gravity Capabilities (Honest Inventory)

| Capability | Actual Status | Notes |
| --- | --- | --- |
| **Nano Banana (`image-generator` subagent)** | **Available** | Powered by Nano Banana. Already generated `about-editorial`, `work-mono`, and `desk-setup` WebP sets. |
| **Local Chrome + CDP Headless Testing** | **Available** | `C:\Program Files\Google\Chrome\Application\chrome.exe` + Node `v25.5.0` WebSocket CDP works reliably (`68/68` viewport sweeps, PNG captures). |
| **Interactive `browser` subagent** | **Degraded (429 quota)** | Hit `RESOURCE_EXHAUSTED` on previous attempt; local headless Chrome CDP is the verified fallback. |
| **Web Research (`search_web`)** | **Available** | Public web research works (Awwwards, Godly, SiteInspire, Poly Haven, AmbientCG). Pinterest login-gated pins will not be bypassed. |
| **Terminal / Asset Pipeline** | **Available** | `npm`, `ffprobe`, `ffmpeg`, `@gltf-transform/cli`, `npx lighthouse`, `git`. |
| **MCP Servers Attached** | **Available** | `figma_figma`, `gemini-api_gemini-api-docs`, `invideo_invideo`, `kling-ai_kling-ai`, `vercel-plugin_vercel`, `Roblox_Studio`. |
| **Relevant Installed Skills** | **Available** | `a11y-debugging`, `chrome-devtools`, `debug-optimize-lcp`, `react-best-practices`, `verification`, `figma-design-to-code`, `figma-use`, `ui-plugin-navigation`. |
| **Firefox Cross-Browser Testing** | **Not Installed** | Cannot test Firefox locally in this environment. |

---

## 3. Uploaded User Images (Measured via `ffprobe`)

| Filename | Dimensions | Size | Assessment |
| --- | :---: | :---: | --- |
| `media_1798439191078_0110be9a.jpg` | `736 × 1239` | `175.7 KB` | Style reference only — blue cutting-mat desk layout. |
| `media_1798439212910_334f9c1d.jpg` | `864 × 1152` | `329.4 KB` | Poster portrait (green jacket + lime spray). Contains Gemini sparkle bottom-right; crop/regenerate before public use. |
| `media_1798439242997_f4bb6d95.png` | **`200 × 200`** | `47.5 KB` | **Too low-res** for hero or cards. Treat strictly as colour/composition reference for Nano Banana regeneration. |
| `media_1798439286779_e1aadc6d.jpg` | **`1122 × 1402`** | `215.0 KB` | **Best studio identity master** (`7.5×` more pixels than existing `public/images/portrait-dark.jpg` `410 × 512`). Upgrade OG banner & Nano Banana reference to this image. |
| `media_1798439635196_3d446062.jpg` | `832 × 1248` | `74.3 KB` | ID card front design reference (matches archived `id-front.jpg`; baked hole/sticker/sparkle). Rebuild card artwork cleanly in code/canvas layers instead of using this flat raster directly. |

---

## 4. Feature-by-Feature Inventory (Live Rendered Inspection)

| Feature | Existing Status | Visual Quality | Functional Status | Required Action |
| --- | --- | :---: | :---: | --- |
| **Loader (`Loader.tsx`)** | Exists on `/` | Clean | Once-per-session works | Preserve |
| **Mail arrival (`MailPaper.tsx`)** | Exists on `/` | **8.5 / 10** — tactile paper shadow | Works smoothly on scroll | Minor paper-edge thickness & fiber polish |
| **Paper tear (`Tear.tsx`)** | Exists on `/` | **6.5 / 10** — **chest bleed bug** | Works, but portrait opacity leaks green tear strip | **FIX (P0)**: eliminate portrait bleed + right half overlapping `Explore Work →` |
| **Hero (`PORTFOLIO`)** | Exists on `/` | **8 / 10** — strong bouncing type | `Explore Work →` & `Resume ↓` work | Polish portrait cutout edge & replace low-res master ref with `1122×1402` portrait |
| **Cutting-Mat Desk (`AboutDesk.tsx`)** | Exists on `/` | **7 / 10** — phone collides behind ID card; headphone mesh strap artifact | Folder hinge & stickers work | **FIX (P1)**: reposition phone/pen/cable + inspect headphone GLB geometry |
| **3D ID Card & Lanyard (`LanyardCard.tsx`)** | Exists on `/` | **6 / 10** — flat raster baked hole/sticker, thin ribbon strap | Drops at 40%, drag + flip + real QR work | **MAJOR UPGRADE (P0/P1)**: true layered PVC badge, real punched slot, metal swivel clasp + crimp, ~20mm woven stitched strap, subtle clearcoat wear, clean procedural front/back canvas artwork + optional PVC sleeve |
| **About page (`/about`)** | Exists | **9 / 10** — crisp magazine spread + Anti-Gravity matrix | `AG-01..AG-04` nodes & repo links work; `scroll-mt-24` fixed | Optional: link/mount badge preview or deepen personal engineering narrative |
| **Skills & Anti-Gravity (`skills.ts`)** | Exists on `/about` + stickers on `/` | **8.5 / 10** | Interactive 4-node workflow matrix works | Optional: dedicated expandable categories (programming/AI/3D/tools) |
| **Projects Stack (`ProjectsStack.tsx`)** | Exists on `/` | **7 / 10** — **folder bleed bug** | Peels smoothly, `01 / 17` counter works | **FIX (P1)**: make top kraft folder opaque so `NEUROCORE` text does not bleed through `PLAYFORGE` |
| **Work page (`/work`)** | Exists | **9 / 10** — sharp obsidian brutalist contact sheet & index | Filters `17 → 4`, Index Table, cursor preview work | Preserve; polish `DecryptedText` line height on `320px` |
| **Project details (`/projects/:slug`)** | Exists | **8.5 / 10** | Metadata ledger, scrubbed screenshot, sticky notes, `AG-0*` link | Add real README screenshots for `PLAYFORGE` / `NEUROCORE` when supplied |
| **Timeline (`Timeline.tsx`)** | Exists on `/` | **8 / 10** | Torn-top slips slide in smoothly | Add real hackathons/internships once user supplies dates |
| **Resume Scanner (`Scanner.tsx`)** | Exists on `/` | **7.5 / 10** | Scan light bar & safe guard toast work | **BLOCKER**: `public/images/resume.pdf` missing; add physical glass reflection & carriage rail |
| **Contact (`/contact` & `scenes/Contact.tsx`)** | Exists | **9 / 10** | `tel:`, copy chime, `.vcf`, Zod form, keycaps work | Confirm keeping `+91 [redacted-phone]` public; configure X handle |

---

## 5. Confirmed Defects & Improvements (Root Cause & Plan)

### P0 — High Priority
1. **Mid-tear portrait bleed & right-half button overlap** (`src/scenes/MailPaper.tsx`, `src/scenes/Tear.tsx`)
   - *Evidence:* `scratch/phase00/02-tear-mid.png`
   - *What is wrong:* During the center rip, the green torn bottom strip visibly bleeds through Jagetheswaren's black shirt, and the sliding right mail half overlaps `EXPLORE WORK →`.
   - *Why:* Portrait animates `opacity` mid-tear while sitting in front of the green band (`z-[15]`), and the bottom action bar (`z-[17]`) renders before the mail halves (`z-[20]`/`z-[16]`) clear.
   - *Fix:* Keep portrait at `opacity: 1` behind opaque mail halves (animate `scale` / `y` only), and reveal bottom action buttons only after tear progress `> 0.72`.
   - *Verification:* Capture mid-tear frames at `0.35`, `0.5`, `0.68`, `0.85` scroll progress in headless Chrome.

2. **Flat raster ID card & thin ribbon lanyard** (`src/three/LanyardCard.tsx`, `src/three/helpers.ts`)
   - *Evidence:* `scratch/phase00/04-desk-id-front.png`, `05-desk-id-back.png`
   - *What is wrong:* Card artwork uses a cropped 2D AI raster (`id-front-card.webp` / `id-back-card.webp`) with a baked dark hole and blank blue/white sticker; the lanyard strap looks thin and untextured instead of a 20 mm woven polyester strap with stitched seams, metal crimp, and swivel lobster hook.
   - *Fix:* Construct a true product-grade 3D badge in R3F + Rapier:
     - Clean **programmatic high-res canvas textures** (front & back, `1024×1600`) built directly from your sharp `1122×1402` studio portrait (`JK` monogram, crisp typography, microtext, real barcode, subtle lamination grain/micro-scratches, zero baked holes or blank stickers).
     - Real **extruded punched-slot cutout** (`Shape.holes`) in the rounded PVC slab + **optional matte translucent PVC holder sleeve**.
     - **20 mm woven polyester strap** with bump/normal weave map, edge stitching, box-stitch fold, brushed stainless **metal crimp**, **D-ring**, and **articulated swivel lobster hook**.
     - Physics: Rapier rope-joint chain + gentle pointer-velocity wind sway + drag + damped spring flip + subtle scroll drop.
   - *Verification:* Close-up front, back, edge-thickness, and angled specular captures in headless Chrome + real QR scan check.

3. **Missing user-supplied `public/images/resume.pdf` & unconfigured X handle**
   - *Location:* `src/data/profile.ts`, `src/scenes/Scanner.tsx`
   - *Fix:* Request user's real PDF and X handle (never fabricate).

### P1 — Medium Priority
4. **Desk object collision & headphone GLB strap artifact** (`src/three/DeskProps3D.tsx`, `src/scenes/AboutDesk.tsx`)
   - *Evidence:* `scratch/phase00/04-desk-id-front.png`
   - *What is wrong:* Smartphone hides directly behind the hanging ID card; white headphones show a diagonal bar across the ear cup; blue pen intersects behind the yellow sticky note; keyboard cable terminates visibly in space.
   - *Fix:* Reposition phone, pen, and sticky note with clean desk clearances; inspect/rotate or replace the headphone mesh orientation; route keyboard cable off-edge cleanly.

5. **Projects folder translucency bleed** (`src/scenes/ProjectsStack.tsx`)
   - *Evidence:* `scratch/phase00/06-projects.png`
   - *What is wrong:* `NEUROCORE` text shows through the face of the `PLAYFORGE` kraft folder.
   - *Fix:* Force opaque matte kraft backing (`backgroundColor` + `opacity: 1` without transparent bleed) on folder front faces.

6. **Upgrade studio portrait master** (`public/images/portrait-dark.jpg` + `og-image.jpg`)
   - *What is wrong:* Current `portrait-dark.jpg` is only `410×512`. User just uploaded `media_1798439286779_e1aadc6d.jpg` at `1122×1402`.
   - *Fix:* Replace master reference and regenerate crisp responsive AVIF/WebP sets + `og-image.jpg` (`1200×630`) via Nano Banana keeping exact facial identity.

7. **Scanner realism & physical carriage detail** (`src/scenes/Scanner.tsx`)
   - *Fix:* Add subtle brushed aluminum scan carriage bar, glass edge bevel/specular highlight, and realistic paper edge drop shadow.

### P2 — Minor Polish
8. **`DecryptedText` eyebrow scramble wrapping on `320px` mobile** (`scratch/phase00/09-contact-320.png`, `10-work-320.png`)
   - *Fix:* Apply `whitespace-nowrap` / slightly shorter label or fixed `min-h` so text never shifts vertically while unscrambling on `320px` screens.
9. **Touch target polish on `/` inline Featured index chips** (`PLAYFORGE`, `NEUROCORE`, `TideWatch`, `HackSync AI` measured `24px` tall on `390×844`).
10. **Verify public phone display approval:** `+91 [redacted-phone]` is already live in V3 `profile.ts`, `/contact`, `scenes/Contact.tsx`, `Scanner.tsx`, and `.vcf` — re-confirm before keeping it public.

---

## 6. Responsive & Performance Baseline (Already Verified)

- **68-check viewport overflow sweep (`17` viewports × `4` routes: `1920×1080` down to `320×700`):** **`0` overflows**.
- **Console errors / failed network requests:** `0` / `0`.
- **Lighthouse Desktop (post-V3):**
  - `/`: Perf `96`, A11y `100`, BP `100`, SEO `100` (`FCP 0.3s`, `LCP 0.8s`, `CLS 0.026`, `TBT 150ms`)
  - `/work`: Perf `100`, A11y `100`, BP `100`, SEO `100` (`FCP 0.3s`, `LCP 0.7s`, `CLS 0`, `TBT 0ms`)
  - `/about`: Perf `100`, A11y `100`, BP `100`, SEO `100` (`FCP 0.3s`, `LCP 0.7s`, `CLS 0.001`, `TBT 0ms`)
  - `/contact`: Perf `99`, A11y `100`, BP `100`, SEO `100` (`FCP 0.3s`, `LCP 0.9s`, `CLS 0`, `TBT 0ms`)
- **Zero blank/white viewport gaps found** across `total scrollH = 18738` (`about: 3600`, `projects: 8460`, `timeline: 13500`, `scanner: 15750`, `contact: 18000`).

---

## 7. Open Decisions for Gate A Approval

1. **ID card lanyard mounting:** Hang directly from the **top edge of the screen** like a suspended employee badge (recommended — matches cutting-mat desk & keeps face clear), **or** loop around a visible fabric neck strap?
2. **ID card sleeve:** Bare rounded matte laminated PVC card with real punched slot, **or** card tucked inside a matte translucent PVC holder sleeve?
3. **Where should the upgraded 3D ID badge live?** Keep it on `/` (cutting-mat desk Scene 3) only, **or** also embed a lighter interactive badge preview on `/about`?
4. **Public phone number:** Confirm keeping **`+91 [redacted-phone]`** publicly displayed on `/contact`, footer, Scanner, and `.vcf` vCard (or hide it)?
5. **Missing real assets/content:** Provide `public/images/resume.pdf`, X handle (if any), and any real hackathon/game jam/internship dates for `src/data/experience.ts`.
6. **Nano Banana portrait regeneration:** Approve using the crisp `1122×1402` uploaded studio portrait (`media_1798439286779_e1aadc6d.jpg`) to upgrade the hero cutout, ID badge portrait, and `og-image.jpg` (zero Gemini watermarks).
