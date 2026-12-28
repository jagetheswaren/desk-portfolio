# Final Automation Report — `desk-portfolio`

**Audit Date:** 2026-12-29 04:30 +05:30 (`2026-12-28T23:00Z`)  
**Repository:** `https://github.com/jagetheswaren/desk-portfolio`  
**Branch / Commit SHA:** `main` · `750c1b08f5cd851023fb730c4d5787b1674ed48e` (`750c1b0`)  
**Production URL:** `https://desk-portfolio-woad.vercel.app`  
**Active Deployment:** `dpl_81bEjhV3zsfQMac3FegqiSAhuiKy` (`READY`, `target: production`, `region: iad1`, `aliasError: null`, ready at `2026-12-29 04:26:43 +05:30`)  
**Scope:** Point-in-time automated verification, security audit, and pre-approval preparation for one real email test. *(Not a continuous background monitor.)*

---

## 1. Environment Verification (Metadata Only — Zero Values Read or Exposed)

| Variable | Target | Type / Visibility | ID | Created (IST) | Last Updated (IST) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `RESEND_API_KEY` | `production` | `sensitive` / `secret` | `iIzvnXSZDzmsX49j` | `2026-12-29 03:59:35` | `2026-12-29 04:25:02` | Present & **rotated** (`updatedBy: jagetheswaren`) |
| `CONTACT_TO_EMAIL` | `production` | `encrypted` | `q55AyQBqqpigBWmn` | `2026-12-29 03:59:35` | `2026-12-29 03:59:35` | Present & unchanged (`updatedBy: null`) |
| `CONTACT_FROM_EMAIL` | `production` | `encrypted` | `jAZ4U1L9Yq5KzMkd` | `2026-12-29 03:59:35` | `2026-12-29 03:59:35` | Present & unchanged (`updatedBy: null`) |

- `hiddenProductionEnvCount`: `0` · `securityIssues`: `[]` on all three variables.
- **Old exposed key revocation in Resend:** **Unverified** — cannot be checked independently from Vercel or this workspace. Confirm manually at `https://resend.com/api-keys`.

---

## 2. Automated Build, Test & Secret Scans

| Check | Command / Tool | Result | Notes |
| --- | --- | --- | --- |
| Dependencies | `node_modules` check | `PASS` | Present; lockfile untouched |
| Git cleanliness | `git status -sb` | `PASS` | `main...origin/main` clean prior to writing this report |
| TypeScript | `npx tsc -b` | `PASS` | `TSC_EXIT=0` |
| Production build | `npm run build` | `PASS` | `BUILD_EXIT=0`, built in `7.13s` (existing chunk-size advisory + Zod `@__PURE__` comment notes) |
| API & security tests | `test-api-v9.mjs` | `14 / 14 PASS` | `TESTS_EXIT=0` |
| Dependency audit | `npm audit --omit=dev` | `PASS` | `0 vulnerabilities` (`AUDIT_EXIT=0`) |
| Client bundle / `src/` secret scan | `\bre_[A-Za-z0-9_]{16,}` (case-sensitive) | `PASS` | `0` matches |
| Client `VITE_RESEND` / `api.resend.com` scan | `Select-String` | `PASS` | `0` matches in `src/`, `index.html`, `dist/assets/` (sole hit is server-side `api/contact.ts:232`) |
| `api/contact.ts` secret scan | `\bre_[A-Za-z0-9_]{16,}` | `PASS` | `0` matches |
| Git history secret scan | `git log --all` (`re_` keys / `.env` files) | `PASS` | `0` real keys, `0` `.env` files committed |
| Vercel build log scan | `dpl_81bEjhV3zsfQMac3FegqiSAhuiKy` | `PASS` | `0` `re_` keys, `0` env assignments, `0` error events |

### API Test Suite Breakdown (`14 / 14 PASS`)
1. `GET` returns `405 METHOD_NOT_ALLOWED` with `Allow: POST`
2. Invalid `Origin` returns `403 FORBIDDEN_ORIGIN`
3. Non-JSON `Content-Type` returns `415`
4. Oversized `>16 KB` payload returns `413`
5. Malformed JSON returns `400 INVALID_JSON`
6. Invalid email & missing fields return `400 VALIDATION_ERROR`
7. Honeypot spam field rejected with `400`
8. Missing Resend env vars return `503 NOT_CONFIGURED`
9. Rate limiting returns `429` + `Retry-After` on 6th request
10. CRLF injection stripped + server ISO `Submitted:` timestamp + mocked `200 SUCCESS`
11. Resend HTTP `422` failure returns `502` without leaking provider body
12. Resend `200` without `id` returns `502 DELIVERY_FAILED`
13. Resend network exception returns `502 DELIVERY_FAILED`
14. Zero phone leaks and zero real Resend keys in tracked repo files

---

## 3. Production Health Checks (Non-Destructive)

Target: `https://desk-portfolio-woad.vercel.app` (`dpl_81bEjhV3zsfQMac3FegqiSAhuiKy`, commit `750c1b08f5cd851023fb730c4d5787b1674ed48e`)

| Request | Status | Latency | Content-Type | Key Headers / Length |
| --- | --- | --- | --- | --- |
| `GET /` | `200` | `562 ms` | `text/html; charset=utf-8` | `Cache-Control: public, must-revalidate, max-age=0` |
| `GET /api/contact` | `405` | `418 ms` | `application/json; charset=utf-8` | `Allow: POST`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` |
| `POST /api/contact` (`{}`) | `400` | `418 ms` | `application/json; charset=utf-8` | `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` |
| `HEAD /images/resume.pdf` | `200` | `278 ms` | `application/pdf` | `Content-Length: 104349` |

No real contact inquiry was submitted during health checks.

---

## 4. Contact Form Automation QA (Mocked `/api/contact`, Headless Chrome CDP)

Tested `http://localhost:4173/contact` with in-page mocked `/api/contact` responses (zero network mail calls): **`11 / 11 PASS`** (`CONTACT_QA_EXIT=0`).

1. Renders `#inq-name`, `#inq-email`, `#inq-message` — `PASS`
2. Empty submit shows all 3 `aria-invalid="true"` errors and blocks `fetch` — `PASS`
3. Invalid email and short message rejected client-side — `PASS`
4. Filled `#website` honeypot blocks `fetch` — `PASS`
5. Mocked `503` renders honest `Configuration Required — Message Not Sent` banner + `mailto:` draft link — `PASS`
6. Mocked `429` renders `Rate limit reached` alert — `PASS`
7. Mocked `502` renders `DELIVERY_FAILED` alert with `Retry` button — `PASS`
8. Mocked `200` renders `Accepted by email provider for delivery. (ref: test_ref)` and clears form — `PASS`
9. Zero horizontal overflow: `1440×900` (`1425 <= 1440`), `390×844` (`390 <= 390`), `320×700` (`320 <= 320`) — `PASS`
10. Zero console errors — `PASS`
11. Zero uncaught exceptions — `PASS`

**Minor code observation (non-blocking):** In `src/pages/Contact.tsx`, `inquirySchema` checks `website: z.string().max(0).optional()` before the explicit `if (parsed.data.website)` branch (line 125). Bots are still silently blocked, but line 125–128 is unreachable dead code.

---

## 5. Real Email Delivery Test Status

- **Status:** **NOT SENT — awaiting explicit user approval.**
- **Planned action upon approval:** Submit **one** test inquiry via the live `/contact` form (`POST https://desk-portfolio-woad.vercel.app/api/contact`) using Resend:
  - **Recipient:** configured `CONTACT_TO_EMAIL` (not decrypted during this audit; documented project destination is `jagetheswaren@gmail.com`)
  - **Name:** `Portfolio Verification Test`
  - **Email (reply-to):** `jagetheswaren@gmail.com`
  - **Topic:** `General Inquiry`
  - **Message:** `Automated end-to-end contact form verification for desk-portfolio production deployment dpl_81bEjhV3zsfQMac3FegqiSAhuiKy (commit 750c1b0). Please confirm receipt and discard.`
- Post-send verification will report backend HTTP status, returned Resend message ID, and honest acceptance/delivery status (HTTP `200` alone only confirms provider acceptance, not inbox placement). No automatic retries on failure.

---

## 6. Production Hardening Audit (Read-Only — No Changes Applied)

### HTTP Security Headers (`GET /` live response)
| Header | Observed Value | Status |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Present |
| `X-Content-Type-Options` | `nosniff` | Present |
| `X-Frame-Options` | `DENY` | Present |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Present |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Present |
| `Content-Security-Policy` | *(absent)* | Missing (gap) |

### Firewall, API Abuse & Domain Status
- **Vercel Firewall (`get_firewall_config active`):** `configured: false` — default platform firewall only; **no custom WAF rate-limit rule** is configured for `/api/contact`.
- **Application-layer defenses (`api/contact.ts`):** same-host `Origin` check (`403`), `application/json` check (`415`), `16 KB` body limit (`413`), strict Zod validation (`400`), `website` honeypot (`400`), CRLF / control-char stripping on email headers, null-byte stripping on message text, `8 s` upstream timeout, ephemeral per-instance IP rate limit (`5` req / `15 min`, max `1000` buckets), `Cache-Control: no-store`, non-leaking `502` responses, zero `console.*` logging.
- **Custom domains (`list_project_domains`):** only `desk-portfolio-woad.vercel.app` (`verified: true`) is attached — no custom domain yet.
- **Email sender domain:** `CONTACT_FROM_EMAIL` uses Resend's sandbox sender (`onboarding@resend.dev`), restricting reliable delivery to the Resend account owner's address. To verify a custom domain, add your owned domain in **Resend → Domains** and apply the **exact** SPF/DKIM/DMARC DNS records Resend generates (never guessed or invented records).

---

## 7. Remaining Issues & Recommended Next Actions

1. **Confirm old Resend key revocation** manually in [Resend API Keys](https://resend.com/api-keys) *(unverifiable externally)*.
2. **Approve (or adjust) the one real email test** in Section 5 to validate live delivery through the rotated key.
3. **Add a Vercel Firewall WAF rate-limit rule** on `POST /api/contact` so rate limiting persists across cold starts and serverless instances.
4. **Add a custom sending domain in Resend** and update `CONTACT_FROM_EMAIL` once you connect a domain you own.
5. **Consider authoring & testing a `Content-Security-Policy` header** compatible with Vite bundles, WebGL2 shaders, Draco/workers, and inline styles (test in report-only mode first).
6. **Optional cleanup:** remove unreachable `if (parsed.data.website)` branch in `src/pages/Contact.tsx` and optionally schedule recurring uptime monitoring if ongoing checks are desired.
