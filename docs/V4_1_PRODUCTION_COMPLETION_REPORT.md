# V4.1 — Production Completion Report

**Date:** 2026-12-28  
**Project path:** `c:\Users\jaget\Desktop\pofi`  
**Repository:** `https://github.com/jagetheswaren/desk-portfolio`  
**Branch:** `main`  
**Previous commit:** `f6a4463` (V4.0)  
**Remote base:** `4b302e8` (`origin/main` — **NOT pushed and NOT deployed**)

---

## A. Architecture
- **Frontend:** React `18.3.1`, TypeScript `5.7.2`, Vite `6.0.7`, Tailwind CSS `4.0.0`, React Router `7.18.8`, Zod `4.6.7`, GSAP `3.12.7` + Lenis `1.1.20`, Framer Motion `11.15.0`.
- **3D & Physics:** Three.js `0.170.0`, React Three Fiber `8.17.10`, Drei `9.120.4`, Rapier `1.5.0` (lazy-loaded on scroll inside `ErrorBoundary` + `webglcontextlost` recovery).
- **Backend API:** Vercel Serverless Function (`api/contact.ts`, standard Web Fetch API signature) sending plain-text inquiries via Resend REST API with zero browser secret exposure.
- **Routing & Caching:** `vercel.json` excludes `/api` and `/api/*` from the SPA catch-all rewrite, sets security headers, and configures scoped `Cache-Control` headers for `/assets/*` (immutable 1y), `/models/*`, `/draco/*`, `/textures/*`, `/images/*`, `/sitemap.xml`, and `/robots.txt`.
- **Data:** Centralized local data (`src/data/profile.ts`, `experience.ts`, `skills.ts`, `projects.ts` + `projects.generated.json` covering 17 public repositories; meta repos hidden). Offline GitHub sync (`scripts/fetch-projects.mjs`) never blocks page loads and now preserves previous verified data on transient API errors/rate limits.

---

## B. Features Completed / Improved / Still Incomplete
- **Improved in V4.1:**
  - `api/contact.ts`: standardized response union (`SUCCESS`, `VALIDATION_ERROR`, `RATE_LIMITED`, `NOT_CONFIGURED`, `DELIVERY_FAILED`, `METHOD_NOT_ALLOWED`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE`, `INVALID_JSON`, `INVALID_BODY`, `FORBIDDEN_ORIGIN`), `Allow: POST` `405` handlers (`GET`/`PUT`/`PATCH`/`DELETE`/`OPTIONS`), `Retry-After` on `429`, bounded `rateBuckets` pruning, UTF-8 byte-length check (`16 KB`), `AbortSignal.timeout(8000)`, same-origin check when `Origin` header is sent, header control stripping on all envelope fields, and Resend `id` confirmation check before returning `SUCCESS`.
  - `src/pages/Contact.tsx`: exact `"Configuration Required — Message Not Sent"` banner, `maxLength` constraints + live `X / 4000` counter, synchronous double-submit guard, dedicated `RATE_LIMITED`, `DELIVERY_FAILED` (with `Retry` + `mailto:` draft), `SENT` (`role="status"` + `aria-live="polite"` + short ref id), and `Dismiss` error states.
  - `src/components/PvcCardFallback.tsx`: extracted shared bare matte PVC HTML fallback card (punched slot, flip, real QR, 3 verified white social links) removing 112 lines of duplication in `src/scenes/AboutDesk.tsx` and giving desktop `ErrorBoundary`/`webglcontextlost` full feature parity with mobile.
  - `scripts/fetch-projects.mjs`: `AbortSignal.timeout(10000)`, `403`/`429` rate-limit warnings, strict `https://github.com/` URL validation, and preservation of prior `languages`/`features`/`problem` on transient failures.
  - `src/components/RouteMeta.tsx`: single deduplicated `<link rel="canonical">` managed cleanly on non-local indexable routes (removed on `noindex` / `localhost`, zero invented domains).
  - `src/pages/Work.tsx`: fixed real tablet (`768×1024`) `<select>` clipping defect caught during screenshot review (`sm:grid-cols-2 lg:grid-cols-12`, giving `Sort: Featured` full width at both `768px` and `1024px`).
  - `vercel.json`: added scoped `Cache-Control` headers alongside existing security headers.
  - `docs/V4_1_PRODUCTION_AUDIT.md` & `docs/VERCEL_PRODUCTION_SETUP.md`.
- **Still incomplete (requiring user assets/credentials):**
  1. Live Resend credentials + verified sender domain (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`).
  2. Real resume file at `public/images/resume.pdf`.
  3. Optional `POPAI` README, X handle, verified hackathon/internship dates, and final confirmed production domain for `SITE_URL`.

---

## C. Contact Delivery Status
- **Real local env credentials present?** **No** (`RESEND_API_KEY=False`, `CONTACT_TO_EMAIL=False`, `CONTACT_FROM_EMAIL=False` — no secrets printed or committed).
- **Direct API handler test matrix (`17` assertions — all passed):**
  - `GET`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` → `405 METHOD_NOT_ALLOWED` (`Allow: POST`)
  - Cross-origin `Origin: https://evil.example` → `403 FORBIDDEN_ORIGIN`
  - `text/plain` → `415 UNSUPPORTED_MEDIA_TYPE`
  - Malformed JSON → `400 INVALID_JSON`
  - UTF-8 multi-byte payload > `16 KB` → `413 PAYLOAD_TOO_LARGE`
  - Invalid fields → `400 VALIDATION_ERROR`
  - Honeypot filled → `400 VALIDATION_ERROR`
  - Missing credentials → `503 NOT_CONFIGURED` listing exact required env vars
  - Mocked Resend `422` → `502 DELIVERY_FAILED` (upstream body **not** leaked)
  - Mocked Resend `200 {}` (no `id`) → `502 DELIVERY_FAILED`
  - Mocked Resend network throw → `502 DELIVERY_FAILED`
  - Mocked Resend `200 { id: "mock-accept-123" }` + CRLF injection attempt → `200 SUCCESS` with `id` and CRLF stripped from subject
  - Rate limit (`6` sequential requests from one IP) → 5× `503`, 6th **`429 RATE_LIMITED`** with `Retry-After: 900`
- **Provider acceptance verified with real credentials?** **No** (credentials unavailable; only mocked upstream acceptance verified).
- **Real inbox delivery verified?** **No** (cannot verify without live Resend credentials & verified domain).
- **Rate-limiting limitation:** In-memory limiter is instance-local across ephemeral serverless cold starts; pair with Vercel Firewall WAF rate limiting (documented in `docs/VERCEL_PRODUCTION_SETUP.md`).

---

## D. Project Archive
- Live search, technology dropdown, tier tabs, sort selector (`Featured`, `Updated`, `A–Z`, `Stars`), URL persistence (`useSearchParams`), refresh persistence, browser back/forward, empty state, and reset filters all verified in headless Chrome (`?tier=engineering&tech=Python&sort=updated` → `4 / 17 SHOWN`, refresh preserved, `/projects/playforge` → `history.back()` → `/work`).

---

## E. 3D, Scanner & Fallbacks
- Desktop 3D ID badge (`LanyardCard.tsx`), procedural `StudioHeadphones3D`, cable-free mechanical keyboard, mouse, smartphone, and pen preserved intact.
- Mobile & WebGL fallback share `PvcCardFallback.tsx` (`FLIP ID CARD` → `SHOW FRONT`, live QR `data:image/`, 3 verified social links).
- Resume Scanner (`Scanner.tsx`) checks `HEAD /images/resume.pdf` for `application/pdf`, avoids fake downloads, and displays `PDF file not yet uploaded at public/images/resume.pdf`.
- `prefers-reduced-motion: reduce` verified: skips mail curtains, keeps `PORTFOLIO` hero readable with zero overflow.

---

## F. Security & Privacy
- `npm audit`: **`0 high`, `0 critical`, `4 moderate`** (dev-only `@gltf-transform/cli` → `@donmccurdy/caporal` → `glob` / `minimatch`; verified unreachable from `dist/assets/*.js`).
- `dist/` check: **zero** `process.env`, **zero** `import.meta.env.VITE_`, **zero** dev CLI packages (`minimatch`/`caporal`). Only plain user-facing env-name instructions inside `Contact.tsx`.
- `git grep`: `ZERO_PHONE`, `ZERO_SECRETS`. No `.env` committed.
- Hero portrait SHA-256 unchanged: `6F51CBBB11491ECCF189408682708DDF3A0F7AA57CF622FF4A27A0E64285F897`.

---

## G. Performance (Measured — V4.1 Build, `scratch/lh7/`)

| Route | Mode | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`/`** | Desktop | **99** | **100** | **100** | **100** | `0.3 s` | `0.7 s` | `0.025` | `60 ms` |
| **`/`** | Mobile | **86** | **100** | **100** | **100** | `1.1 s` | `3.5 s` | `0` | `260 ms` |
| **`/work`** | Desktop | **100** | **100** | **100** | **100** | `0.3 s` | `0.6 s` | `0.001` | `0 ms` |
| **`/work`** | Mobile | **94** | **100** | **100** | **100** | `1.1 s` | `3.0 s` | `0.002` | `50 ms` |
| **`/about`** | Desktop | **100** | **100** | **100** | **100** | `0.3 s` | `0.7 s` | `0.001` | `0 ms` |
| **`/about`** | Mobile | **85** | **100** | **100** | **100** | `2.1 s` | `4.0 s` | `0` | `80 ms` |
| **`/contact`** | Desktop | **99** | **100** | **100** | **100** | `0.3 s` | `0.8 s` | `0` | `0 ms` |
| **`/contact`** | Mobile | **87** | **100** | **100** | **100** | `1.1 s` | `4.1 s` | `0.001` | `90 ms` |

- Mobile scores reflect Lighthouse simulated slow 4G + 4× CPU throttling while retaining full self-hosted webfonts (`134 KB` CSS), GSAP/Lenis, Framer Motion, and lazy-loaded R3F/Rapier bundles (`index` chunk `438.39 KB` / `148.32 KB` gzip).

---

## H. Browser QA & Device Note
- **Physical Android device:** Not connected (`adb` not installed). All mobile checks used **Chrome headless device emulation** (`390×844`, `375×812`, `320×700`, `430×932`, `768×1024`).
- **9-viewport matrix (`1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, `430×932`, `390×844`, `375×812`, `320×700` × `4` routes = `36` checks):** **`0` horizontal overflows**.
- **Broken images on `/about`:** `[]` (`0`).
- **Console errors:** `0`.
- **Network failures on static `vite preview`:** `["404 http://localhost:4173/api/contact"]` (expected — static Vite preview has no Vercel Serverless Function runtime).
- **Tablet fix verified:** `tablet-work-v41-fixed.png` (`768×1024`) and `laptop-work-v41-fixed.png` (`1024×768`).
- **Screenshots (`scratch/v41/`):** `contact-desktop-v41.png`, `home-reduced-motion.png`, `tablet-work-v41-fixed.png`, `laptop-work-v41-fixed.png`, `mobile-about-v41.png`, `mobile-badge-qr-v41.png`.

---

## I. Remaining Blockers Before Live Production
1. Configure `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` (with verified Resend sender domain) in Vercel Project Settings.
2. Add real `public/images/resume.pdf`.
3. Optionally set `SITE_URL` and re-run `npm run generate-sitemap` once the production domain is confirmed.
4. Pair `POST /api/contact` with Vercel Firewall WAF rate limiting.

---

## J. Git State
- **Branch:** `main`
- **Commit:** See latest `git log -n 1` reported in the handoff message (committed immediately after this report).
- **Working tree:** Clean after commit.
- **Push / Deploy:** **None executed.** Waiting for explicit user approval.
