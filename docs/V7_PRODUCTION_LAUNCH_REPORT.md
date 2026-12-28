# V7 Production Launch Report

- **Date:** 2026-12-29
- **Repository:** https://github.com/jagetheswaren/desk-portfolio
- **Branch:** `main`
- **Production URL:** https://desk-portfolio-woad.vercel.app
- **Vercel Project:** `ai-code-review-assistant/desk-portfolio` (`prj_svp5hqhstpyK6sORLxXSbYpqOSSO`)
- **Starting Commit:** `6cb0b2a`
- **Initial Launch Deployment:** `dpl_5ujtNyKbgtwqvXDfPCAT5WrMJAgm` (`READY`, built directly from GitHub commit `055077a`)

## 1. Completed Features & Upgrades
- **Vector A4 Resume PDF (`public/images/resume.pdf`):** Generated a crisp 1-page vector-text A4 PDF (`141.5 KB`) directly from the user's uploaded resume with zero fabricated facts or phone numbers. Returns `200 application/pdf` on production.
- **Synced Verified Data:** Updated `src/data/profile.ts`, `src/data/experience.ts`, and `src/data/aboutCopy.ts` with verified Education (`Expected 2029`, `Diploma in CSE`, `SSLC: 235/500`), Internships (`AIDA Creatives`, `Gateway Software Solutions`), Activities (`Adobe University Hackathon 2026`, `Unstop Quizverse 2026`), and LeetCode (`https://leetcode.com/u/Jagetheswaren/`).
- **Procedural 3D Project Model (`src/three/ProjectModel3D.tsx`):** Added an interactive, pointer-draggable procedural Three.js artifact per `/projects/:slug` page styled by primary language and tier, with WebGL fallback and reduced-motion support.
- **Expandable Editorial Timeline (`src/scenes/Timeline.tsx`):** Added `All / Education / Internships / Activities` tabs, accessible expandable details (`aria-expanded`), and linked repository chips.
- **Resume Scanner & Private Local PDF Inspector (`src/scenes/Scanner.tsx`):** Added real PDF inspection modal for the bundled resume plus a 100% client-side PDF upload inspector (`%PDF-` header validation, 5 MB cap, version/page/size metadata extraction, zero external upload).
- **About & Contact Enhancements:** Added Internships, Certifications & Activities, and verified LeetCode links across `/about` and `/contact`.
- **Cleanup:** Removed unused `@react-three/rapier` from `package.json` (`0` imports) and deleted obsolete `src/components/PeelStickerBadge.tsx` (replaced by `FreeStickerLayer`).
- **SEO & Metadata:** Regenerated `public/sitemap.xml` (21 URLs) and `public/robots.txt` using `https://desk-portfolio-woad.vercel.app`, added `<link rel="canonical">`, `og:url`, absolute `og:image`/`twitter:image`, and LeetCode in JSON-LD `sameAs`. Set the GitHub repository homepage link to `https://desk-portfolio-woad.vercel.app`.
- **Documentation & Screenshots:** Replaced outdated V3 README with full V7 docs and captured 11 fresh screenshots in `docs/screenshots/v7-*.png`.

## 2. API & Privacy Verification (`api/contact.ts`)
All 11 automated tests passed locally:
- `GET /api/contact` → `405 METHOD_NOT_ALLOWED` (`Allow: POST`)
- Cross-origin `POST` → `403 FORBIDDEN_ORIGIN`
- Non-JSON `Content-Type` → `415 UNSUPPORTED_MEDIA_TYPE`
- Oversized `>16 KB` payload → `413 PAYLOAD_TOO_LARGE`
- Malformed JSON → `400 INVALID_JSON`
- Invalid form fields → `400 VALIDATION_ERROR` with field-level errors
- Honeypot trap (`website`) → `400 VALIDATION_ERROR`
- Missing Resend env vars → `503 NOT_CONFIGURED` with `requiredEnv` list
- Rate limiting (`>5` req / IP window) → `429 RATE_LIMITED` (`Retry-After`)
- CRLF header stripping + mocked Resend upstream → `200 SUCCESS`
- Private phone number (`[redacted-phone]`) scan across `src/`, `public/`, `api/`, `index.html` → `0` hits

## 3. Build & Browser QA
- **Build:** `tsc -b && vite build` passed in `7.05s` (`0` TypeScript errors).
- **Responsive Overflow Sweep:** `45 / 45` checks passed (`0` horizontal overflow) across `1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, `430×932`, `390×844`, `375×812`, and `320×700` on `/`, `/work`, `/about`, `/contact`, and `/projects/playforge`.
- **Console / Network:** `0` console errors, `0` failed requests.
- **Note on Lighthouse:** Full CLI Lighthouse was not re-executed during this V7 launch turn; previous V3.3 scores (`99–100`) are therefore not copied forward as V7 scores.

## 4. Live Production Endpoint Checks (`https://desk-portfolio-woad.vercel.app`)
- `/` → `200 text/html; charset=utf-8`
- `/work` → `200 text/html; charset=utf-8`
- `/about` → `200 text/html; charset=utf-8`
- `/contact` → `200 text/html; charset=utf-8`
- `/projects/playforge` → `200 text/html; charset=utf-8`
- `/projects/vel-studio-web` → `200 text/html; charset=utf-8`
- `/sitemap.xml` → `200 application/xml`
- `/robots.txt` → `200 text/plain; charset=utf-8`
- `/images/resume.pdf` → `200 application/pdf` (`144,884` bytes)
- `GET /api/contact` → `405 METHOD_NOT_ALLOWED`
- `POST /api/contact` → `503 NOT_CONFIGURED`
- Security headers confirmed: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

## 5. Remaining User-Only Actions
1. **Configure Resend Email Credentials in Vercel** (`Settings → Environment Variables` on `desk-portfolio`):
   - `RESEND_API_KEY`
   - `CONTACT_TO_EMAIL` (e.g., `jagetheswaren@gmail.com`)
   - `CONTACT_FROM_EMAIL` (verified sender address in Resend)
   - Redeploy once added, then authorize a single live email delivery test.
2. **Verify Exact SkillRack Hash:** The SkillRack profile URL in `public/images/resume.pdf` was transcribed from the uploaded raster JPEG (`skillrack.com/profile/571573/c5777fbac66012d8387cb09c5c608cdf12d431ad`); please double-check the hex hash against your account.
3. **Optional Custom Domain:** If you connect a custom domain later, re-run `SITE_URL=https://<domain> npm run generate-sitemap` and update canonical/OG URLs in `index.html`.
