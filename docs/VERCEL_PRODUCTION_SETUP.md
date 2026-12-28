# Vercel Production Setup & Deployment Checklist

This repository is ready for Vercel deployment once you approve publishing and supply your email credentials in Vercel Project Settings. **No deployment or environment changes have been executed automatically.**

---

## 1. Build & Output Settings (Vercel Project)
| Setting | Value |
| :--- | :--- |
| **Framework Preset** | Vite |
| **Install Command** | `npm ci` (or `npm install`) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Node.js Version** | `20.x` or newer (matches `@types`/Vite 6) |
| **Serverless Functions** | Auto-detected from `/api/contact.ts` (Web Fetch API signature) |

`vercel.json` excludes `/api` and `/api/*` from the SPA fallback rewrite, adds standard security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`), and sets cache lifetimes for `/assets/*` (immutable 1 year), `/models/*`, `/draco/*`, `/textures/*`, `/images/*`, `/sitemap.xml`, and `/robots.txt`.

---

## 2. Required Server-Side Environment Variables
Set these in **Vercel Dashboard → Project → Settings → Environment Variables** (Production & Preview scopes as needed). **NEVER prefix secret variables with `VITE_`**, because Vite bundles `VITE_*` variables into public browser JavaScript.

| Variable | Required | Scope | Purpose / Format |
| :--- | :---: | :--- | :--- |
| `RESEND_API_KEY` | Yes (for form delivery) | Production / Preview (Sensitive) | Secret API key from Resend (`https://resend.com/api-keys`). |
| `CONTACT_TO_EMAIL` | Yes (for form delivery) | Production / Preview | Destination inbox (e.g. `jagetheswaren@gmail.com`). |
| `CONTACT_FROM_EMAIL` | Yes (for form delivery) | Production / Preview | Verified sender on your Resend domain (e.g. `Portfolio <noreply@your-verified-domain.com>`). |
| `SITE_URL` | Optional (build-time) | Production | Canonical origin without trailing slash (used when running `npm run generate-sitemap`). |
| `GITHUB_TOKEN` | Optional (local script) | Local only | Raises GitHub REST API rate limits during `npm run fetch-projects`. |

> **Sender Domain Verification (Resend):** Verify a domain you control inside Resend (SPF + DKIM DNS records). Unverified sender domains will cause Resend to reject requests (`HTTP 403/422`), which `api/contact.ts` surfaces safely as `DELIVERY_FAILED`.

---

## 3. Optional Distributed Rate Limiting
`api/contact.ts` includes a bounded, instance-local in-memory rate limiter (`5` requests / `15` minutes per IP, returning `429` with `Retry-After`). Because serverless instances are ephemeral and can scale horizontally, pair this endpoint in production with:
- **Vercel Firewall / WAF Rate Limiting rule** targeting `POST /api/contact` (recommended zero-code platform layer), OR
- **Upstash Redis** (only if you later need shared cross-region counters).

No database or Redis dependency is bundled into the repository.

---

## 4. Resume PDF Activation
Place your real resume PDF at:
```text
public/images/resume.pdf
```
Rebuild and redeploy. `src/scenes/Scanner.tsx` inspects `HEAD /images/resume.pdf` for `content-type: application/pdf` and automatically switches from the unavailable state to a real download (`Jagetheswaren-K-Resume.pdf`) with zero code edits.

---

## 5. Sitemap Regeneration After Domain Assignment
Once your production domain is confirmed, regenerate `public/sitemap.xml` and update `Sitemap:` in `public/robots.txt`:
```bash
SITE_URL=https://your-verified-domain.com npm run generate-sitemap
```

---

## 6. Post-Deploy Smoke Test Checklist
1. Refresh directly on `/`, `/work`, `/about`, `/contact`, `/projects/playforge`, and `/this-should-404`.
2. Confirm `GET /api/contact` returns `405` JSON (`Allow: POST`), not HTML.
3. Submit `/contact` with valid fields and verify:
   - API returns `200 { ok: true, code: "SUCCESS", id: "..." }` (provider acceptance).
   - Check the **actual destination inbox** (and spam folder) to confirm real inbox delivery.
4. Confirm `GET /sitemap.xml` and `GET /robots.txt` return `200` with the correct domain.
5. Confirm security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) and `Cache-Control: public, max-age=31536000, immutable` on `/assets/*.js`.
