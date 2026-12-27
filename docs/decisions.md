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
