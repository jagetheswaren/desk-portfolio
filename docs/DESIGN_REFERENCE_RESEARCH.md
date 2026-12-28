# Phase 01 — Design Reference Research & Art Direction

**Date:** 2026-12-28  
**Method:** Live public web research (`search_web` — login-gated Pinterest pins were NOT bypassed), combined with visual analysis of the 5 user-uploaded references and Phase 00 live screenshots.

---

## 1. Curated Visual & Technical References

| # | Reference / Resource | URL | Key Principles Extracted | What NOT to Copy |
| --- | --- | --- | --- | --- |
| 1 | **Awwwards — Developer Award & Editorial Portfolios** | https://www.awwwards.com/ | Tactile z-index layering, deliberate editorial serif + mono metadata pairings, GSAP/ScrollTrigger physics weight, clean grid rules over flashy 3D gimmicks | Avoid heavy intro lock-ins or decorative WebGL backdrops that hide text |
| 2 | **Godly — Tactile Editorial Showcases** | https://godly.website/ | Heavy-stock paper feel, hairline dividers, drag mechanics simulating physical cards, restrained colour registers | Avoid sterile SaaS minimalism or uniform bento grids |
| 3 | **SiteInspire — Editorial / Portfolio Index** | https://www.siteinspire.com/ | Structural typography, generous negative space, crisp baseline alignment, case-study broadsheet pacing | Avoid forcing identical layouts across every route |
| 4 | **Vercel Engineering — Interactive 3D Event Badge** | https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber | `@react-three/rapier` `useRopeJoint` chain (`fixed → j1 → j2 → j3 → j4`), `useFrame` Catmull-Rom strap update, `kinematicPosition` pointer drag with inertia release | Do not copy Vercel branding, dark neon backdrop, or event-pass copy |
| 5 | **React Bits — Lanyard / Text & Micro-Interactions** | https://reactbits.dev/ | Selective tactile primitives (`DecryptedText`, `Magnet`, `TiltedCard`, `SpotlightCard`, `ClickSpark`, `Noise`) vendored locally with reduced-motion guards | Do not stack every effect on every element |
| 6 | **Poly Haven — CC0 Textiles & Metals** | https://polyhaven.com/textures | Physically accurate PBR roughness/normal workflow (fabric `metalness: 0`, brushed steel `metalness: 1`, non-colour normal space) | Do not fetch textures from remote CDNs at runtime |
| 7 | **ambientCG — CC0 `Paper003`, `Paper004`, Fabric & `Metal009`** | https://ambientcg.com/ | Already locally integrated paper scans (`paper-crumpled-*`, `paper-kraft-*`); procedural weave & brushed metal grain maps eliminate external weight | Avoid raw colour-tinted normal maps as CSS overlays |
| 8 | **Sketchfab — 3D ID Card & Lanyard Construction** | https://sketchfab.com/search?type=models&q=id+card+lanyard | Real-world badge anatomy: ~54×86 mm ratio, genuine punched slot, crimp collar, D-ring, swivel lobster hook, 20 mm woven strap with stitched hems | Do not download non-CC0/account-gated meshes |
| 9 | **User Ref — Blue Cutting-Mat Desk (`media_1798439191078_0110be9a.jpg`)** | Local upload | Spatial balance between cobalt grid mat, kraft folder, hanging top-left ID badge, single-row software stickers, peripheral hardware | Do not copy Al Faruq's layout 1:1 or Instagram mockup |
| 10 | **User Ref — Employee ID Badge (`media_1798439635196_3d446062.jpg`)** | Local upload | Dark charcoal woven polyester strap, box-stitched fold, brushed silver swivel clasp, bold `JK` monogram + cobalt bar + B&W portrait + barcode | Do not use the flat raster image directly (it bakes in a fake hole, blank sticker, and Gemini sparkle) |

---

## 2. Phase 00 Decisions Applied (User-Approved)

1. **Lanyard mounting:** Suspended employee ID badge hanging directly from the **top edge of the screen** — ~20 mm woven polyester strap with visible twill threads, stitched edge hems, box-stitched fold, brushed steel crimp, D-ring, and swivel lobster clasp.
2. **Card construction:** **Bare matte laminated PVC card** (rounded corners, subtle micro-grain wear, genuine punched slot cutout via `Shape.holes`, **no** translucent sleeve).
3. **Badge placement:** Upgraded main 3D badge on `/` (Scene 3 cutting-mat desk). `/about` stays lightweight without a duplicate 3D canvas.
4. **Privacy (Mandatory):** **Remove `+91 [redacted-phone]`** from `profile.ts`, `/contact`, footer keyboard, `Scanner.tsx`, downloadable `.vcf` vCard, and `README.md`.
5. **Missing content:** Keep `resume.pdf` safe guard (no fake PDF), **remove unconfigured X keycap / empty X slot** until a verified handle is provided, keep verified education entries only.
6. **Portrait protection:** Do **NOT** run Nano Banana portrait generation or edit Jagetheswaren's face until the user approves the exact proposed prompts (listed at Gate B). Purely programmatic crop/format conversion of his real uploaded `1122×1402` photo (`media_1798439286779_e1aadc6d.jpg`) is used strictly inside the ID card photo window.

---

## 3. Page-by-Page Art Direction

| Route | Visual Identity | Essential Changes | Optional Later Enhancements |
| --- | --- | --- | --- |
| `/` Home — Mail & Tear | Tactile editorial off-white cotton paper + cobalt/lime accent rip | Fix mid-tear chest bleed & right-half button overlap; keep `PORTFOLIO` hero composition intact | Nano Banana refined hero cutout (pending prompt approval) |
| `/` Scene 3 — Cutting-Mat Desk & 3D Badge | Industrial workbench (self-healing cobalt grid mat, upper-left soft studio light) | Product-grade procedural 3D PVC badge + punched slot + woven stitched lanyard + swivel lobster hook; clear smartphone/pen/headphone collisions; route keyboard cable off-edge | Custom Blender GLB if Blender is installed later |
| `/` Scene 4 — Project Folders | Archival kraft cardstock stack on cutting mat | Eliminate `NEUROCORE` translucency bleed through `PLAYFORGE` folder face | Add real README screenshots for `PLAYFORGE`/`NEUROCORE` |
| `/` Scene 5 — Timeline | Pinned ruled ledger + torn-top paper slips | Verified education only | Add real hackathons/internships when dates provided |
| `/` Scene 6 — Resume Scanner | Industrial flatbed optical scanner | Add brushed aluminum carriage rail, glass reflection specular, paper edge shadow; remove phone number | Connect real `public/images/resume.pdf` once uploaded |
| `/` Scene 7 — Contact Keyboard | Sculpted mechanical keyboard deck | Remove phone number & unconfigured X keycap; 4 crisp tactile keycaps (Email, LinkedIn, GitHub, Instagram) | Re-add X once verified handle supplied |
| `/work` | Swiss Brutalist Contact Sheet (`#0E0E10`, `#E8623D`) | Stabilize `320px` `DecryptedText` height | Nano Banana monochrome plate refresh |
| `/about` | Warm Magazine Spread (`#F6F0E4`, `#2E5A4C`) | Keep existing crisp editorial layout & interactive `AG-01..AG-04` matrix | Expandable skill category drawer |
| `/contact` | Executive Stationery (`#F2F0EC`, `#1F4FD8`) | **Remove phone card completely**; clean Email + vCard (no phone) + verified profiles + Zod dispatch form | Optional real serverless endpoint if requested later |

---

## 4. Mobile-Specific Decisions
- Below `768px`, `/` keeps a clean vertical stack with a high-res static/interactive **front/back 3D-rendered PVC badge preview** (flip toggle, `>= 44px` tap target, real scannable QR code + LinkedIn/GitHub/Instagram icons) — zero heavy Rapier physics overhead on low-power phones.
- All navigation, filter tabs, buttons, and contact actions preserve `>= 44×44px` tap targets and `0 px` horizontal overflow down to `320×700`.
- `prefers-reduced-motion: reduce` disables WebGL swing drops, scramble ticks, and scroll pinning cleanly.
