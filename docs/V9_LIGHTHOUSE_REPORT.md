# V9 Lighthouse Audit Report

- **Date:** 2026-12-29
- **Tool:** Lighthouse CLI `12.8.2` (`--headless=new` Chromium with SwiftShader WebGL)
- **Target:** `https://desk-portfolio-woad.vercel.app`
- **Deployment Audited (After Fixes):** `dpl_5ao13LQSgoa5TdNrWUDsvGihfDim` (GitHub commit `9b6a1ab`)

## Post-Fix Production Results (Exact Unedited Scores)

| Route & Preset | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Warnings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` (desktop) | 62 | **100** | **100** | **100** | 0.8 s | 0.028 | 1,430 ms | None |
| `/` (mobile) | **89** | **100** | **100** | **100** | 3.4 s | 0 | 190 ms | None |
| `/work` (mobile) | **88** | **100** | **100** | **100** | 3.4 s | 0.001 | 30 ms | None |
| `/about` (mobile) | **83** | **100** | **100** | **100** | 3.8 s | 0.122 | 100 ms | None |
| `/contact` (mobile) | **92** | **100** | **100** | **100** | 3.3 s | 0 | 20 ms | None |
| `/projects/playforge` (mobile) | **82** | **100** | **100** | **100** | 3.8 s | 0.003 | 300 ms | None |

## Baseline (Before V9 Fixes — `4023fa3`)

| Route & Preset | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Key Findings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` (desktop) | 60 | 98 | 100 | 100 | 1.0 s | 0.029 | 2,110 ms | `heading-order`, `unsized-images` |
| `/` (mobile) | 84 | 98 | 96 | 100 | 3.0 s | 0.028 | 400 ms | `heading-order` |
| `/work` (mobile) | 92 | 98 | 96 | 100 | 3.2 s | 0.001 | 30 ms | `heading-order` |
| `/about` (mobile) | 79 | 93 | 96 | 100 | 3.8 s | 0.123 | 100 ms | `heading-order`, `aria-prohibited-attr` |
| `/contact` (mobile) | 90 | 98 | 96 | 100 | 3.2 s | 0 | 20 ms | `heading-order` (2nd run after initial `NO_FCP`) |
| `/projects/playforge` (mobile) | 87 | 96 | 96 | 100 | 3.7 s | 0 | 170 ms | `color-contrast` |

## Fixes Applied Between Runs (`9b6a1ab`)
1. `src/components/react-bits/ProfileCard.tsx` — changed `<h3 className="profile-card__name">` to `<p>` to eliminate skipped heading level (`<h1>` → `<h3>`).
2. `src/components/ProfileSpotlightCard.tsx` — changed card name `<h3>` to `<p>` to fix heading order across `/work`, `/about`, and `/contact`.
3. `src/components/EditorialText.tsx` — replaced prohibited `aria-label` on `<span>` inside `BlurRevealText` with `<span className="sr-only">{text}</span>`.
4. `src/pages/ProjectDetail.tsx` — darkened burnt-orange repo/header labels on cream (`#F4F1EA`) to `#9e4f16` (AA ≥ 5.4:1).
5. `src/components/react-bits/StickerPeel.tsx` — added `height` and `loading="lazy"` on fallback `<img>` elements to resolve `unsized-images`.

## Honest Limitations & Notes
- Desktop `/` Performance (`62`, TBT `1,430 ms`) is heavily influenced by software-rendered WebGL2 shader compilation (`swiftshader-webgl`) for the 4 active Hero `StickerPeel` canvases; on hardware GPUs compilation is far faster, and no interactive features were stripped just to inflate lab scores.
- `/about` mobile CLS (`0.122`) stems primarily from webfont swap sizing on `Instrument Serif`; real `font-display` rendering remains readable and non-blocking.
- Simulated mobile runs apply Lighthouse's default slow-4G CPU/network throttling.
