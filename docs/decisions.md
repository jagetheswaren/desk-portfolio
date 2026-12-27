# Architectural & Engineering Decisions Log

## Phase 0 — Setup

1. **Git isolation**: The parent directory `C:\Users\jaget` contains an unrelated git repository. Initialized a fresh standalone git repository inside `c:\Users\jaget\Desktop\pofi` so portfolio commits remain isolated.
2. **React 18 + R3F compatibility**: Locked `@react-three/fiber@^8.17.10`, `@react-three/drei@^9.120.4`, `@react-three/rapier@^1.5.0`, and `three@^0.170.0` specifically for React 18 compatibility (avoiding R3F v9 which targets React 19).
3. **Scroll & animation single source of truth**: One `Lenis` instance wired into one `GSAP ScrollTrigger` registration inside `src/app/providers.tsx` using `gsap.ticker.add` and `gsap.ticker.lagSmoothing(0)`. No React state is updated on scroll.
4. **Fonts via `@fontsource`**: Loaded Fraunces (700, 900), Archivo Black (400), Inter (400, 500), and JetBrains Mono (400, 500, 700) locally so there is zero external font latency and zero layout shift.
5. **Tailwind CSS v4 as layout utilities only**: Configured `@tailwindcss/vite` with all color, font, spacing, shadow, and motion tokens declared as CSS custom properties inside `src/styles/theme.css` so Phase 8's palette swap changes only one file.
6. **Audio system**: Built `useAudio` on the Web Audio API (with Howler available in dependencies for fetched audio clips in Phase 1). Audio starts muted by default and exposes a clear mute/unmute toggle stored in a provider context.
7. **Image filenames**: Preserved exact source formats for `id-front.jpg`, `id-back.jpg`, `ref-id-1.png`, `ref-id-2.jpg`, `ref-hero.jpg`, `ref-desk.jpg`, `portrait-dark.jpg`, and `hero-portrait.png`. Flagged missing `resume.pdf` and `ref-id-3.jpg` to the user without inventing replacements.
8. **Skills & best practices followed**:
   - GSAP ScrollTrigger pinning, scrub, timelines, and `matchMedia` ready
   - Lenis smooth scrolling synced to ScrollTrigger via shared ticker
   - React Three Fiber / drei / Rapier lazy-loading & DPR cap (≤ 1.5) architecture ready
   - Seeded deterministic SVG/clip-path tear helper (`src/utils/tearPath.ts`)
   - Reduced motion hook (`useReducedMotion`) + CSS `@media (prefers-reduced-motion: reduce)`
   - Accessible focus outlines, semantic landmarks, and keyboard-friendly route structure

## Phase 1 — Assets

1. **3D models**: Downloaded 4 models from `vinish.dev` (CC BY 4.0) and 6 models from `mint.gg` (CC0 1.0). Compressed all 10 GLBs via `scripts/optimize-models.mjs` (`@gltf-transform/cli` Draco + 1024px WebP), reducing total payload from ~9.3 MB to **974.6 KB** (every file 24.5–149.7 KB).
2. **Paper textures**: Replaced Vecteezy scraping with direct CC0 PBR scans from `ambientCG` (`Paper003` creased white, `Paper004` kraft brown) plus two locally generated transparent torn-edge PNGs (`torn-edge-bottom.png`, `torn-edge-slip.png`) with lighter cotton-fiber lips.
3. **Icons**: Exported 15 monochrome SVGs from installed `simple-icons@14.5.0`, downloaded `linkedin.svg` from Devicon (since `simple-icons` v14 removed LinkedIn), and fetched 12 full-color Devicon SVGs for desk stickers.
4. **Audio**: Synthesized 6 lightweight Foley clips (`click`, `peel`, `rustle`, `scanner`, `stamp`, `tear`) encoded at 64 kbps mono MP3 via FFmpeg (**23.5 KB total**), wired into `Howler` inside `src/app/providers.tsx` (muted by default, lazy-loaded on unmute).
5. **Hero portrait weight**: Noted `hero-portrait.png` is 3,017.7 KB (1500×2000). Preserved unmodified for now — can optimize/convert to WebP in Phase 7 if needed for Lighthouse.

## Phase 2 — Scenes 1 & 2 (Mail Paper, Tear & Hero)

1. **Single seamless pinned stage**: Mounted `TearHeroLayer` directly underneath the incoming mail sheet and split warm-paper curtains inside `MailPaperScene` so the tear reveals the hero with zero seam or scroll jump.
2. **Wind curve & dynamic shadow**: Used GSAP `MotionPathPlugin` (registered once in `providers.tsx`) with a 3-point curved path + keyframed flutter sway (`+14° → -2°`), `scrub: 1.2`, and an altitude-reactive shadow layer that tightens and darkens as the sheet settles.
3. **Organic tear seam**: Upgraded `src/utils/tearPath.ts` with seeded S-curve drift, jagged multi-octave spikes, a `0.25%` closed overlap to prevent pre-tear hairline gaps, and protruding lighter cotton-fiber lip polygons rendered behind each clipped half.
4. **Hero typography & portrait**: Split `PORTFOLIO` into 9 spans with exact prompt offsets/rotations (scaled proportionally by `0.44×` on mobile via `gsap.matchMedia()`). Applied white die-cut sticker outline via stacked CSS `drop-shadow`s around the alpha portrait.
5. **Tactile sound cue**: Plays `/audio/tear.mp3` once on crossing `progress >= 0.42` (muted by default).
6. **Reduced motion**: Skips pinned travel and tearing under `prefers-reduced-motion`, showing the static readable hero immediately.

## Phase 3 — Scene 3 (About Desk & Physics Lanyard ID Card)

1. **Exact ID card texture extraction**: Auto-measured the exact CR80 card rectangle inside `id-front.jpg` / `id-back.jpg` (`454×710` / `453×710`), generated crisp `2×` rounded-corner transparent PNGs (`id-front-card.png`, `id-back-card.png`), and measured the exact QR box (`left: 21.41%, top: 28.59%, w: 58.28%, h: 37.32%, bg: #ECE5DB`) and all 4 icon slots so the `360×360` QR and Simple Icons align pixel-perfectly.
2. **Physics lanyard (`@react-three/rapier`)**: 5-segment rope joint chain (`fixed -> j1..j4 -> card`) with damping and dynamic `CatmullRomCurve3` woven fabric strap ribbon + 3D chrome clasp. Physics pauses until Scene 3 reaches `40%`, then triggers a one-shot drop impulse. Pointer drag switches the card body to `kinematicPosition`; short clicks (< 6 px travel) flip the card 180° via a spring damper.
3. **Offline Draco decoding & procedural Environment**: Copied Three.js Draco decoder WASM files locally to `/public/draco/` and replaced external HDRI `<Environment preset>` with local `<Lightformer>` panels — zero external CDN fetches.
4. **Local 3D canvases**: Used only two lazy-loaded canvases (`DeskProps3D` for headphones, mouse, smartphone, keyboard, pen; `LanyardCard` for the physics badge) with DPR capped at `1.5`.
5. **Accessible keyboard flip & mobile stack**: Included a `"FLIP ID CARD"` button for keyboard users on desktop and a full vertical mobile layout with real QR + clickable social icons on `< 768px`.

## Phase 4 — Projects (GitHub Fetch, Folder Stack & Showcase Page)

1. **Live GitHub data (`scripts/fetch-projects.mjs`)**: Fetched all 19 public non-fork repos for `jagetheswaren`, stripped markdown badges/code blocks to extract real README problem summaries, bullet features (filtering out heading labels ending in `:`), screenshot URLs, live demo URLs, topics, and exact GitHub Languages API byte-share percentages into `src/data/projects.generated.json`. Zero invented metrics or screenshots.
2. **Hand-editable layer (`src/data/projects.ts`)**: Imports generated JSON and applies overrides (`hidden: true` on meta repos `jagetheswaren` and `resume`, leaving 17 visible project folders). Placed `ai-code-review-assistant` (renamed **IntelliReview AI**) on top of the stack as the complete Phase 4 showcase page for review.
3. **Manila folder stack (`ProjectsStack.tsx`)**: Pinned ScrollTrigger sequentially lifts folders up and left to reveal the next, updating the `01 / 17` side counter via DOM refs (zero React re-renders). Hover lifts `12px`, tilts toward pointer, pops tab `8px`, and plays `/audio/rustle.mp3`. Click hinges the cover open and navigates to `/projects/:slug`.
4. **Showcase project page (`ProjectDetail.tsx`)**: Built all 7 beats (ink-stamp title + shake, laptop frame with scrubbed screenshot scroll, yellow problem note, mint features note with mask wipes, die-cut tech stickers + exact language bar chart, `KeyCap` anchor links without nested buttons, and `Next, <name>` folder tab) plus `prefers-reduced-motion` support and keyboard focus rings.

## Phase 5 — Remaining Project Copy + Scenes 5, 6 & 7

1. **Remaining project data cleanup (`src/data/projects.ts`)**: Cleaned raw README badge/URL strings in `problem` for `pulseworks-ai`, `playforge`, `hacksync-ai`, `tidewatch`, `popai`, and `full-stack-internship` using each repo's own real GitHub description — zero invented copy.
2. **Scene 5 (`Timeline.tsx`)**: Left-pinned paper ledger card + vertical ink rail drawing down with scroll while verified education entries slide in from the right as torn-top paper slips (`/textures/torn-edge-slip.png`), one per `60vh`. Zero invented awards.
3. **Scene 6 (`Scanner.tsx`)**: Flatbed scanner resting on the blue cutting mat. Pinned ScrollTrigger sweeps a horizontal optical light bar across the glass, revealing a live resume summary sheet via `clip-path` and playing `/audio/scanner.mp3` once on enter. `Download resume (PDF)` safely checks `HEAD /images/resume.pdf` before downloading so missing uploads show a crisp toast instead of saving a 404 HTML page.
4. **Scene 7 (`Contact.tsx`)**: Large clickable email headline above an angled mechanical keyboard chassis with decorative key rows framing the 5 real interactive keycaps (`Email`, `LinkedIn`, `GitHub`, `Instagram`, `X`). `pointerdown` depresses each key `6px` with `/audio/click.mp3`; `pointerup` copies the email (`Copied` toast) or opens verified links in a new tab (X warns cleanly if unconfigured).

## Phase 6 — Polish

1. **Scene 0 Loader (`Loader.tsx`)**: Plain tilted paper strip typing `LOADING DESK...` character by character once per tab session (`sessionStorage`), waiting for `document.fonts.ready` capped at `850ms` max so LCP stays fast, then sliding upward off the desk. Skipped under `prefers-reduced-motion`.
2. **Shared `SoundToggle` component**: Extracted with a crisp monochrome speaker SVG (no emoji) and mounted across `Home`, `ProjectDetail`, and `NotFound` so audio stays controllable everywhere.
3. **Open Graph & SEO meta tags**: Generated `public/images/og-image.jpg` (`1200×630`, 82.8 KB) from real `portrait-dark.jpg` and wired `og:*`, `twitter:card`, `theme-color`, `apple-touch-icon`, and `favicon.svg` in `index.html`.
4. **404 polish (`NotFound.tsx`)**: Added translucent tape strip, `404` accent label, tactile key-shadow return link, and high-contrast yellow focus ring.
5. **Minor visual tweaks**: Tightened Scene 2 mid-tear curtain timing (`w-[51.5%]`, `0.45`), brought Scene 3's `ABOUT · JK` blue tab above the open dossier sheet, and tightened sticker spacing so all 6 Devicon stickers fit on one row on desktop.

## Phase 7 — Performance & QA

1. **WebP texture optimization**: Converted derived assets (`hero-portrait-clean.png`, `id-front-card.png`, `id-back-card.png`) to crisp alpha-preserving WebP (`5,137 KB → 125.2 KB`, **97.6% saved**), removed the 3 duplicate derived PNGs, and added explicit `width`/`height` + `fetchPriority="high"` on the hero portrait to prevent CLS. All user originals remain untouched.
2. **Lighthouse audit fixes**:
   - Added `public/robots.txt` (`Allow: /`) to fix SEO `robots-txt`.
   - Replaced Scene 5 stretched `<img src="/textures/torn-edge-slip.png">` with CSS `background-image` to fix Best Practices `image-aspect-ratio`.
   - Raised WCAG color contrast across Scene 4 active folder tab (`#9e4f16`), Scene 6 scanner label (`#f4f1ea/72`), and Scene 7 keyboard legends (`ESC` `#a8322a`, function/modifier keys `#f4f1ea/75–78`).
   - Removed overriding `aria-label` prefix mismatch on Scene 4 folder buttons so accessible names match visible folder text.
   - Widened Scene 3 sticker strip so all 6 stickers sit cleanly on one row down to `1280px`.
3. **Browser matrix note**: Verified in Chrome at `1280×720` and `390×844` (zero horizontal overflow, 0 console errors). Firefox is not installed locally on this machine — noted for manual cross-browser check.

## Portfolio V2 Refinement (Review Feedback)

1. **Quiet `SectionNav` + Hero actions**: Added a compact archival top-left section nav (`About · Projects · Timeline · Resume · Contact`) via Lenis smooth scrolling, a grounded 1-line engineering statement in the hero, and restrained `Explore Projects →` / `Resume ↓` buttons on the lower accent band.
2. **About focus areas & honest X guard**: Added a concise `AI Engineering · Full-Stack Systems · 3D Web · Developer Tooling` line inside the dossier sheet, and guarded unconfigured `X` links on both the 3D ID card back and mobile ID card back so nothing navigates to a generic homepage.
3. **3-tier project hierarchy (`src/data/projects.ts`)**: Classified all 17 visible repos into **Featured (4)**: `PLAYFORGE`, `NEUROCORE`, `TideWatch`, `HackSync AI`; **Engineering (5)**: `IntelliReview AI`, `Border Safety Alert System`, `Nexora Ops`, `Transform2Shape`, `PulseWorks AI`; and **Archive (8)**. Added tier badges, `Updated YYYY-MM` / `LIVE` markers, and a one-click Featured quick-jump strip above the folder stack.
4. **Case study metadata ledger (`ProjectDetail.tsx`)**: Added real GitHub API metadata (`Tier`, `Primary Language`, `Status: Public Repository`, `Updated`, `Stars`) below the ink-stamp title.
5. **Scanner & Contact polish**: Expanded the A4 scanner preview to show the top 6 prioritized repos (4 Featured + 2 Engineering), added `L` paper alignment crop marks and a `Direct PDF ↓` header action, tightened Timeline slip spacing to `50vh`, and added a clear Contact invitation, plain accessible link row, `Desk Edition v2.0`, and `Back to top ↑`.
