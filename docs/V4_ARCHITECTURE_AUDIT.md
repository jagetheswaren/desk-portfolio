# V4.0 — Complete Architecture & Functional Audit

**Date:** 2026-12-28  
**Project path:** `c:\Users\jaget\Desktop\pofi`  
**Repository:** `https://github.com/jagetheswaren/desk-portfolio`  
**Branch:** `main`  
**Actual HEAD at audit time:** `82d2db3` (V3.5 release candidate — includes `53fd937` cited in brief)  
**Verified installed stack:** React `18.3.1`, TypeScript `5.7.2`, Vite `6.0.7`, Tailwind CSS `4.0.0`, Three.js `0.170.0`, React Three Fiber `8.17.10`, Drei `9.120.4`, Rapier `1.5.0`, GSAP `3.12.7`, Lenis `1.1.20`, Framer Motion `11.15.0`, React Router `6.28.0` (upgrade queued to `7.18.8`), Zod `4.6.7`, `qrcode` `1.5.4`.

---

## 1. Feature Status Inventory

| Area / Feature | Status Before V4.0 | Evidence / Root Cause | V4.0 Action |
| :--- | :--- | :--- | :--- |
| **Home `/` (`MailPaper`, `Tear`, `AboutDesk`, `ProjectsStack`, `Timeline`, `Scanner`, `Contact`)** | Working | Pinned scroll scenes, 3D desk props, bare PVC ID badge, opaque kraft stack, keyboard footer. | Add `RouteMeta`, `ErrorBoundary`, WebGL fallback card, update version copy (`v4.0`), and preserve visual identity. |
| **Work `/work` search** | **Missing** | `src/pages/Work.tsx` only had tier tabs (`All`/`Featured`/`Engineering`/`Archive`) + grid/index view switch. | Add real live search across name, repoName, description, problem, languages, and topics. |
| **Work `/work` technology & sort controls** | **Missing** | No language/tech filter, no sort selector, no URL query persistence, no empty-result reset UI. | Add dynamic technology filter, sort selector (`Tier Order`, `Recently Updated`, `Name A–Z`, `Most Stars`), URL `useSearchParams` sync, live result count, and reset/empty state. |
| **Project Detail `/projects/:slug`** | Working (minor gaps) | Uses real `src/data/projects.ts` data, GitHub language shares, README features, conditional screenshot & live demo. Missing per-route metadata and `/work` link on missing-slug state. | Add `RouteMeta`, improve missing-slug card with `/work` + `/` links. |
| **About `/about`** | Working | Profile, editorial portrait, interactive Gemini Anti-Gravity nodes (`AG-01..AG-04`), tech stack, verified education entries. | Add `RouteMeta` and preserve honest data (no invented dates/awards/internships). |
| **Contact `/contact` form delivery** | **Partially working (mailto-only)** | Validated with Zod + honeypot, then set `submitted=true` and opened `mailto:` showing `"Validated · Ready in mail client"`. No real server endpoint. | Implement real Vercel Serverless Function `api/contact.ts` (Resend REST API, server-side Zod, honeypot check, CRLF header sanitization, best-effort IP rate limit) returning truthful `503 NOT_CONFIGURED` when env vars are missing; wire UI to show real delivery / not-configured / error state with working `mailto:` fallback and direct `mailto:` link. |
| **ID Badge 3D (`LanyardCard.tsx`)** | Working (no WebGL fallback) | Bare matte PVC card with punched slot, steel clasp, woven twill strap, real QR, 3 verified links. No React `ErrorBoundary` or `webglcontextlost` recovery. | Wrap in `ErrorBoundary` + `webglcontextlost` fallback rendering the interactive HTML PVC card (flip, real QR, 3 verified links). Add desktop keyboard `OPEN QR HUB ↗` link when flipped. |
| **Desk Props 3D (`DeskProps3D.tsx`)** | Working (no ErrorBoundary) | Procedural `StudioHeadphones3D` + Draco GLBs (cable-free keyboard, mouse, smartphone, pen). | Wrap in `ErrorBoundary` failing silently to `null` (desk remains fully readable) + `webglcontextlost` handler. |
| **Resume Scanner (`Scanner.tsx`)** | Working (honest missing PDF guard) | `HEAD /images/resume.pdf` checks `content-type: pdf` so SPA HTML fallback is never saved as fake PDF. `public/images/resume.pdf` is genuinely missing. | Keep honest unavailable behavior + add visible `role="status"` inline notice after check so assistive tech & users see clear feedback without fake downloads. |
| **404 Page (`NotFound.tsx`)** | Partially working | Clean card, only linked to `/`, no `noindex` meta tag, no `SectionNav`. | Add `RouteMeta` (`noindex`), `SectionNav`, and links to `/`, `/work`, `/about`, `/contact`. |
| **Error Boundaries (`src/app/router.tsx`)** | **Missing** | Zero React `ErrorBoundary` or route `errorElement`. | Add reusable `src/components/ErrorBoundary.tsx` and wire route `errorElement` + app boundary. |
| **SEO / Sitemap / Structured Data** | **Partially working** | Good static OG tags (`1200×630` clean banner) and `robots.txt`, but **no** per-route title/description updates, **no** `sitemap.xml`, **no** `Sitemap:` entry in `robots.txt`, **no** JSON-LD `Person` schema. | Add `RouteMeta`, `scripts/generate-sitemap.mjs` → `public/sitemap.xml`, update `public/robots.txt`, add JSON-LD `Person` block in `index.html`. |
| **Security: `vercel.json` headers & `/api` routing** | **Needs hardening** | Catch-all rewrite `/(.*) -> /index.html` would swallow `/api/contact` on Vercel; missing `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. | Exclude `/api/(.*)` from SPA rewrite and add standard security response headers. |
| **Security: `react-router-dom` CVEs** | **HIGH vulnerability** | `npm audit` reported `1 high` (`react-router` `6.0.0–7.18.2`: 4 advisories incl. open redirect bypass & ReDoS). | Upgrade `react-router-dom` to `^7.18.8` and remove deprecated `v7_*` router future flags. |
| **Security: `@gltf-transform/cli` advisories** | Moderate (dev-CLI only) | `glob` / `minimatch` transitive advisories inside offline GLB compression CLI. Zero runtime bundle inclusion. | Document honestly; do **not** run destructive downgrade to `3.5.1`. |
| **Security: `KeyCap.tsx` `rel` handling** | Minor hardening | Relies on callers to pass `rel="noopener noreferrer"` when `target="_blank"`. | Automatically enforce `noopener noreferrer` when `target === '_blank'`. |
| **Privacy** | Verified clean | Phone number absent from `src/`, `index.html`, `public/`, `README.md`, vCard, and DOM. Unconfigured X profile omitted. | Maintain zero phone/secret exposure; add `.env.example` (`!.env.example` in `.gitignore`) with blank keys only. |

---

## 2. Verification Findings From `npm audit` (Baseline)
- **Runtime (FIXED in V4.0):** `react-router-dom@6.28.0` → `1 high` (`GHSA-wrjc-x8rr-h8h6`, `GHSA-337j-9hxr-rhxg`, `GHSA-7m2v-44vx-v55w`, `GHSA-x8j4-g9rr-8j87`).
- **Dev-time only (non-runtime):** `@gltf-transform/cli@4.0.10` → `5 moderate` via `@donmccurdy/caporal` → `glob` / `minimatch`. Never bundled into `dist/`.

## 3. External Integrations & Credential Requirements
- **Contact Form (`POST /api/contact` via Resend REST API):** Requires server-side environment variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (configured in Vercel Project Settings, never prefixed with `VITE_`). When unset or running on static `vite preview`, endpoint returns HTTP `503 NOT_CONFIGURED` and the UI surfaces an honest configuration-required notice plus working `mailto:` fallback.
- **Resume PDF (`/images/resume.pdf`):** File not yet supplied by user. Scanner keeps safe unavailable guard.
- **GitHub Project Sync (`npm run fetch-projects`):** Already works locally against public GitHub REST API; optional `GITHUB_TOKEN` increases rate limit.
