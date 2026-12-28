# V4.1 — Production Engineering Audit

**Date:** 2026-12-28  
**Project path:** `c:\Users\jaget\Desktop\pofi`  
**Branch:** `main`  
**Verified HEAD at audit start:** `f6a4463` (V4.0; `6` commits ahead of `origin/main` `4b302e8`)  
**Working tree:** Clean  
**Local env check (values never printed):** `RESEND_API_KEY=False`, `CONTACT_TO_EMAIL=False`, `CONTACT_FROM_EMAIL=False`, `GITHUB_TOKEN=False`, `SITE_URL=False`  
**Physical Android device (`adb`):** Not available (`NO_ADB` — Chrome device emulation will be used and labeled honestly).

---

## 1. Real Production Gaps Identified in V4.0

| ID | Location | Defect / Gap Found | Severity | V4.1 Fix |
| :--- | :--- | :--- | :---: | :--- |
| **G-01** | `api/contact.ts` | Response code used `SENT` instead of standardized `SUCCESS`; no `OPTIONS`/`PUT`/`DELETE`/`PATCH` `405` handlers with `Allow: POST`; no `Retry-After` on `429`. | Medium | Standardize response union (`SUCCESS`, `VALIDATION_ERROR`, `RATE_LIMITED`, `NOT_CONFIGURED`, `DELIVERY_FAILED`, etc.), add `Allow: POST` `405` handlers & `Retry-After`. |
| **G-02** | `api/contact.ts` | Payload size checked `rawText.length` (UTF-16 units) instead of UTF-8 byte length; `fetch()` to Resend lacked timeout; unbounded `rateBuckets` map on warm instances; no upstream `id` confirmation check. | High | Use `TextEncoder().encode().byteLength`, add `AbortSignal.timeout(8000)`, prune expired rate-limit keys when map grows, verify Resend returns non-empty `id` before returning `SUCCESS`. |
| **G-03** | `api/contact.ts` | No same-origin check when `Origin` header is present on browser requests. | Low | Check `Origin` host matches request URL host (while allowing origin-less server/CLI tests). |
| **G-04** | `src/pages/Contact.tsx` | Missing `maxLength` attributes & live character counter; no explicit `Retry` action on `DELIVERY_FAILED` / `RATE_LIMITED`; duplicate-fire guard relied only on button `disabled`; generic `"Configuration Required"` heading instead of `"Configuration Required — Message Not Sent"`. | Medium | Add `maxLength`, counter, synchronous `sending` guard, dedicated `rate_limited`/`error` retry controls, exact heading, and accessible `aria-live="polite"` status announcements. |
| **G-05** | `src/scenes/AboutDesk.tsx` | WebGL fallback PVC card markup was duplicated verbatim in two branches and omitted the 3 verified social icon links shown on mobile. | Medium | Extract reusable `src/components/PvcCardFallback.tsx` shared by mobile (`< 768px`), desktop `ErrorBoundary`, and desktop `webglcontextlost`. |
| **G-06** | `scripts/fetch-projects.mjs` | No request timeout, no HTTP `403`/`429` rate-limit handling (could silently write empty `languages` arrays over good data), no URL/schema guard before overwriting `projects.generated.json`. | Medium | Add `AbortSignal.timeout(10000)`, explicit rate-limit errors, safe URL validation (`https://github.com/`), preserve existing `languages` on partial fetch failures, atomic write guard when repo list fails/empties. |
| **G-07** | `vercel.json` | Missing `Cache-Control` rules for immutable hashed `/assets/*`, `/models/*`, `/draco/*`, `/textures/*`, `/images/*`, `/sitemap.xml`, and `/robots.txt`. | Low | Add explicit scoped cache headers while keeping `/api/*` `no-store`. |
| **G-08** | `src/components/RouteMeta.tsx` | No `<link rel="canonical">` management (and must avoid duplicates on route change or `noindex` pages like 404). | Low | Manage a single canonical `<link>` only on indexable public routes when not on `localhost`/`127.0.0.1` (never invents a production domain). |
| **G-09** | `npm audit` | `0 high`, `0 critical`, `4 moderate` inside dev-only `@gltf-transform/cli` (`@donmccurdy/caporal`, `glob`, `minimatch`). | Low (dev-only) | Re-verify unreachable from `dist/`; keep CLI version intact (auto-fix forces breaking downgrade to `3.5.1`). |
| **G-10** | Verification | V4.0 only ran Lighthouse desktop (no mobile Lighthouse, no `9`-viewport check, no mocked Resend provider-acceptance/rejection/timeout tests, no reduced-motion/WebGL-disabled browser test). | Medium | Run full mocked + live API test matrix, 9-viewport browser QA, reduced-motion + WebGL-unavailable tests, and desktop + mobile Lighthouse. |

## 2. Verified Untouched Assets & Privacy
- `public/images/hero-portrait-clean.webp` — untouched (verified byte-for-byte via SHA-256).
- `public/images/og-image.jpg` — clean V4 `1200×630` studio banner (already approved & integrated in V3.5).
- `public/images/resume.pdf` — genuinely absent (no fake PDF created).
- Phone number — absent from all public source, HTML, README, API, vCard, and DOM.
