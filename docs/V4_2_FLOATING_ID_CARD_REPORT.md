# V4.2 — Ultra-Realistic Floating 3D ID Card Report

**Date:** 2026-12-28  
**Primary files:** `src/three/LanyardCard.tsx`, `src/three/helpers.ts`  
**Previous commit:** `7885a1c` (V4.1)  
**Status:** **Committed locally — NOT pushed to GitHub and NOT deployed.**

---

## 1. Visual & Structural Defects Fixed
1. **Added genuine brushed stainless-steel eyelet/grommet (`createPunchEyeletGeometry`)**: Wraps both front/back rims and the inner wall of the punched stadium slot (`width: 0.44`, `height: 0.115`) with chamfered stainless steel instead of leaving a raw cutout.
2. **Sub-pixel slot keyline alignment**: Replaced hardcoded `TEX_W * 0.355, 62` keyline coordinates with mathematically projected `SLOT_PX_X / Y / W / H` values from `CARD_WIDTH`, `CARD_HEIGHT`, and `PUNCH_SLOT` (eliminates the previous ~18 px vertical mismatch).
3. **White laminated PVC core & sculptural thickness**: Upgraded `CARD_DEPTH` from `0.044` → `0.068` (`CARD_TOTAL_THICKNESS = 0.08976` including `4`-segment chamfered bevels) using matte off-white PVC (`#e6e2d8`, `roughnessMap`) sandwiched beneath obsidian matte front/back prints (`#0d0e13`, `roughness: 0.56`, `clearcoat: 0.12`, `envMapIntensity: 0.34`) so the real white core edge gleams cleanly on every 3/4 and side angle without washing out black ink.
4. **Sculpted multi-part stainless-steel hardware**: Upgraded `MetalClaspAssembly` with rounded bevel shoulder caps, symmetrical front & back twin pressed steel crimp rivets, curved D-ring, sculpted swivel barrel + collar ring, lobster-clasp J-ring threading directly through the eyelet slot, spine + pivot rivet, and spring thumb trigger lever.
5. **Wrap-around studio softbox lighting**: Expanded `<Environment>` (`resolution={128}`) with 5 balanced Lightformers and 3-point key (`#fff9ef`), cool fill (`#cfdcff`), and rim (`#eef3ff`) directional lights — revealing brushed steel, white PVC chamfers, and woven twill grain without neon or bloom.
6. **Floating buoyancy, pointer parallax & resting 3/4 perspective**: Added subtle continuous sinusoidal floating bob/yaw/pitch/roll (`useFrame`, disabled under `prefers-reduced-motion: reduce`), gentle pointer parallax tilt, resting 3/4 angle (`-0.17 rad` front / `π + 0.16 rad` back), and soft depth shadow (`drop-shadow(14px 26px 24px rgba(5, 10, 28, 0.44))`).
7. **Deterministic front/back orientation bug fixed**: During multi-angle QA, Rapier's `RigidBody` was able to rotate freely around Y, occasionally spinning the badge backwards while `flipped` remained `false`. Fixed by locking physics Y-axis spin (`enabledRotations={[true, false, true]}`), resetting rope chain nodes vertically above anchor on drop, lowering drop height/velocity, and tightening damping (`linearDamping: 3.4`, `angularDamping: 4.2`) so `flipGroupRef` controls front/back orientation 100% deterministically while keeping realistic pendulum pitch/roll swing.
8. **Version footer & portrait integrity**: Updated back microtext to `DESK EDITION V4`; left `public/images/id-portrait-clean.webp` and `public/images/hero-portrait-clean.webp` completely untouched.

---

## 2. Build & Bundle Delta
- `npx tsc --noEmit`: **Passed (`0` errors)**
- `npm run build`: **Passed in `7.27s`**
- `LanyardCard` lazy chunk: `2,105.91 kB` (`778.10 kB` gzip) → **`2,108.43 kB` (`778.84 kB` gzip)** (`+0.74 kB` gzip total delta; still strictly lazy-loaded off the `/` critical path).
- Runtime console errors across all multi-angle renders: **`0`**.

---

## 3. Multi-Angle Screenshot Evidence (`scratch/v42/`)
Directory: `C:\Users\jaget\.gemini\antigravity\brain\510a37b3-5567-4a57-a586-fc0f3b3d35df\scratch\v42\`
1. **Front 3/4 resting floating composition:** `v2-02-tilted-right.png` (portrait, `JK`, white PVC core rim, eyelet, steel clasp, soft shadow, clear of mouse & folder)
2. **True side-profile edge thickness (mid-flip ~85°):** `v2-04-back-34-settled.png` & `final-back-hardware.png` (shows chamfered white PVC core thickness and lobster clasp threading straight through the steel eyelet with zero clipping)
3. **Back 3/4 view + close-up hardware macro:** `macro-back-full-34.png` & `macro-back-hardware.png` (QR, `Scan to connect`, 3 verified white social links, twin pressed steel rivets, beveled crimp, D-ring, swivel, box-stitch X-tab)
4. **Woven lanyard macro:** `final-front-hardware.png` (diagonal herringbone twill, cobalt edge piping, dashed white hem stitching)
5. **Mobile (`390×844`) uncropped badge:** `06-mobile-badge.png` (shared `PvcCardFallback` preserving portrait, slot, QR flip & 3 verified social links)

---

## 4. QA Checklist
- Front & back faces verified deterministically (`FLIP ID CARD` ↔ `SHOW ID FRONT` + `QR LINK ↗`): **Pass**
- Genuine punched slot + steel eyelet + lobster clasp clearance (zero clipping): **Pass**
- Drag & release interaction + soft pointer parallax: **Pass**
- `prefers-reduced-motion: reduce` freezes sinusoidal float & pointer tilt cleanly: **Pass**
- WebGL fallback (`PvcCardFallback.tsx` shared with mobile & `ErrorBoundary`): **Pass**
- Zero console errors: **Pass**
- Portrait untouched & zero phone/private info: **Pass**
- `git push` / Vercel deploy: **None executed.**
