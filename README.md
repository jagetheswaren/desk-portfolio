<div align="center">

<img src="public/images/og-image.jpg" alt="Jagetheswaren K. — Desk Portfolio Banner" width="100%" />

<br />

# Jagetheswaren K. — Desk Portfolio

**A tactile, scroll-driven personal resume built like a real physical desk.**  
Paper tear reveals, a pure Three.js physics lanyard ID card, 30 free-dragging WebGL2 peelable stickers, a kraft project folder archive, expandable timeline slips, a real PDF resume scanner, and a mechanical contact keyboard.

<br />

<a href="https://desk-portfolio-woad.vercel.app">
  <img src="https://img.shields.io/badge/LIVE_WEBSITE-1F4FD8?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Website" />
</a>
<a href="https://github.com/jagetheswaren">
  <img src="https://img.shields.io/badge/GITHUB-0B0B0F?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
</a>
<a href="https://www.linkedin.com/in/jagetheswaren-k">
  <img src="https://img.shields.io/badge/LINKEDIN-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
</a>
<a href="https://leetcode.com/u/Jagetheswaren/">
  <img src="https://img.shields.io/badge/LEETCODE-FFA116?style=for-the-badge&logo=leetcode&logoColor=0B0B0F" alt="LeetCode" />
</a>
<a href="mailto:jagetheswaren@gmail.com">
  <img src="https://img.shields.io/badge/EMAIL_ME-D1493F?style=for-the-badge&logo=gmail&logoColor=white" alt="Email Me" />
</a>

<br /><br />

<img src="https://img.shields.io/badge/Version-V9_Production-A9D565?style=flat-square&labelColor=0B0B0F" alt="V9 Production" />
<img src="https://img.shields.io/badge/Lighthouse_A11y_BP_SEO-100_100_100-1F4FD8?style=flat-square&labelColor=0B0B0F" alt="Lighthouse 100 Accessibility Best Practices SEO" />
<img src="https://img.shields.io/badge/API_Tests-14%2F14_Passed-2E5A4C?style=flat-square&labelColor=0B0B0F" alt="14/14 API Tests Passed" />
<img src="https://img.shields.io/badge/npm_audit-0_Vulnerabilities-A9D565?style=flat-square&labelColor=0B0B0F" alt="0 Vulnerabilities" />

</div>

---

## Live Deployment

- **Production URL:** https://desk-portfolio-woad.vercel.app
- **Repository:** https://github.com/jagetheswaren/desk-portfolio
- **Resume PDF:** https://desk-portfolio-woad.vercel.app/images/resume.pdf
- **Sitemap:** https://desk-portfolio-woad.vercel.app/sitemap.xml

---

## Key Features

- **Scene 01–02 (Mail Paper & Hero Reveal):** Plain warm desk opening with animated `scroll` cue, wind-curved mail paper tear with jagged cotton-fiber edges, bouncing `PORTFOLIO` typography, holographic `<ProfileCard />`, and smooth wall-clock fly-in stickers.
- **Scene 03 (Cutting-Mat Desk & 3D Lanyard ID Card):** Pure Three.js woven lanyard + beveled PVC ID badge (`src/three/LanyardCard.tsx`) with flip-to-QR interaction, 3D desk peripherals (`DeskProps3D.tsx`), opening manila folder, and skill stickers.
- **Scene 04 (Project Archive — 17 Public GitHub Repos):** Manila kraft folders lifted sequentially by scroll, featured quick-jump pills, and direct links to `/projects/:slug`.
- **Scene 05 (Interactive Timeline):** Verified **Education**, **Internships** (`AIDA Creatives`, `Gateway Software Solutions`), and **Hackathons/Activities** (`Adobe University Hackathon`, `Unstop Quizverse 2026`) with category tabs, expandable detail drawers, and repo links.
- **Scene 06 (Flatbed Resume Scanner + Private PDF Inspector):** Optical scan bar revealing the real resume, direct download of the bundled 1-page vector A4 PDF (`/images/resume.pdf`), plus a **100% client-side PDF upload inspector** (`%PDF-` magic-header & 5 MB check, local-only preview, never uploaded externally).
- **Scene 07 (Contact Keyboard & SlingButton):** Mechanical keycaps with Web Audio clicks, one-click email copy chime, verified social links, and a physics-driven React Bits `<SlingButton />` back-to-top launcher.
- **30 Free-Dragging WebGL2 Stickers (`FreeStickerLayer`):** Cut-out sheet stickers + custom die-cut originals strictly confined within each single scene or route page so they roam freely and bounce off edges without leaving the page.
- **Custom Cursor & Multi-Route Craft:** Global `<GyroscopeCursor />` (`#3b21ff` / `#fff8fa`), React Bits `<SpotlightCard />` profile cards unified across pages, and scoped design systems per route:
  - **`/`** — Tactile archival desk (`Fraunces`, `Archivo Black`, `JetBrains Mono`)
  - **`/work`** — Swiss Brutalist contact sheet & index table (`Space Grotesk`, `Inter`, `IBM Plex Mono`) with URL-synced search, tier, technology, and sort controls
  - **`/about`** — Obsidian `#0A0A0A` profile over default layered `<TerminalRain />` (`Instrument Serif`, `Plus Jakarta Sans`) with Internships, Certifications, and interactive **Gemini Anti-Gravity Workflows**
  - **`/contact`** — Executive dispatch stationery with `.vcf` vCard download (no phone number), LeetCode/GitHub/LinkedIn/Instagram, and real Resend-backed `/api/contact` form
  - **`/projects/:slug`** — Cutting-mat case study dossiers featuring an interactive procedural Three.js `<ProjectModel3D />`, scrubbed screenshot frame, sticky notes, language breakdown bar, and 3 unique free-dragging stickers per project slug

---

## V7 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-home-hero.png" alt="Home Hero with bouncing PORTFOLIO, ProfileCard, and free-dragging stickers" width="100%" />
      <br /><strong><code>/</code> — Hero Reveal &amp; Stickers</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-home-projects.png" alt="Scene 04 Selected Folders Archive" width="100%" />
      <br /><strong><code>/</code> — 04 Project Archive</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-home-timeline.png" alt="Scene 05 Expandable Timeline" width="100%" />
      <br /><strong><code>/</code> — 05 Expandable Timeline</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-home-scanner.png" alt="Scene 06 Flatbed Resume Scanner" width="100%" />
      <br /><strong><code>/</code> — 06 Resume Scanner &amp; PDF Inspector</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-work.png" alt="Work Archive page" width="100%" />
      <br /><strong><code>/work</code> — Filterable Contact Sheet</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-about.png" alt="About page over Terminal Rain" width="100%" />
      <br /><strong><code>/about</code> — Instrument Serif &amp; Terminal Rain</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-project-playforge.png" alt="PLAYFORGE case study with procedural 3D model" width="100%" />
      <br /><strong><code>/projects/playforge</code> — Procedural 3D Model &amp; Dossier</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/v7-contact.png" alt="Contact page stationery" width="100%" />
      <br /><strong><code>/contact</code> — Direct Channels &amp; API Form</strong>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/v7-mobile-home.png" alt="Mobile Home 390x844" width="29%" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/v7-mobile-work.png" alt="Mobile Work 390x844" width="29%" />
</p>

---

## Tech Stack

- **Core:** React 18, TypeScript 5.7, Vite 6, React Router 7, Tailwind CSS 4
- **3D & WebGL:** Three.js (`LanyardCard.tsx`, `DeskProps3D.tsx`, `ProjectModel3D.tsx`), custom WebGL2 peel shader (`StickerPeel.tsx`), 2D canvas `TerminalRain.tsx`
- **Motion & Scroll:** GSAP + ScrollTrigger, Lenis, Framer Motion
- **Validation & Data:** Zod 4, QRCode, static GitHub repo sync (`scripts/fetch-projects.mjs`)
- **Backend / Hosting:** Vercel Serverless Functions (`api/contact.ts`, Resend REST API), strict security headers in `vercel.json`

---

## Project Structure

```text
api/
  contact.ts                 # Vercel POST endpoint (Zod, CRLF guard, honeypot, rate limit, Resend)
docs/
  screenshots/               # Live V7 desktop & mobile screenshots
  V7_PRODUCTION_LAUNCH_REPORT.md
  V9_LIGHTHOUSE_REPORT.md
  V9_FINAL_PRODUCTION_REPORT.md
  FINAL_AUTOMATION_REPORT.md
public/
  assets/stickers/           # 30 die-cut transparent PNG stickers
  images/resume.pdf          # Real 1-page vector A4 resume PDF
  images/og-image.jpg        # 1200x630 social preview banner
  robots.txt / sitemap.xml   # Production SEO assets
scripts/
  fetch-projects.mjs         # Syncs real public GitHub repo data
  generate-sitemap.mjs       # Builds sitemap.xml from SITE_URL
src/
  components/                # FreeStickerLayer, GyroscopeCursor, TerminalRain, ProfileSpotlightCard, etc.
  components/react-bits/     # StickerPeel, SlingButton, ProfileCard, SpotlightCard, Magnet, Noise
  data/                      # profile, experience, skills, stickers, projects, aboutCopy
  pages/                     # Home, Work, About, Contact, ProjectDetail, NotFound
  scenes/                    # MailPaper, Tear, AboutDesk, ProjectsStack, Timeline, Scanner, Contact
  three/                     # LanyardCard, DeskProps3D, ProjectModel3D
```

---

## Local Development

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # tsc -b && vite build
npm run preview      # http://localhost:4173
```

Optional scripts:

```bash
npm run fetch-projects                          # refresh src/data/projects.generated.json from GitHub API
SITE_URL=https://desk-portfolio-woad.vercel.app npm run generate-sitemap
```

---

## Contact API & Environment Variables

`POST /api/contact` (`api/contact.ts`) accepts `{ name, email, topic, message, website? }`:

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `RESEND_API_KEY` | Yes (for live email) | Server-only Resend API key (`https://resend.com`) |
| `CONTACT_TO_EMAIL` | Yes (for live email) | Destination inbox |
| `CONTACT_FROM_EMAIL` | Yes (for live email) | Verified Resend sender address |
| `SITE_URL` | Optional | Canonical origin for `scripts/generate-sitemap.mjs` |
| `GITHUB_TOKEN` | Optional | Higher rate limit for local `fetch-projects` |

**Never prefix server secrets with `VITE_`.** When Resend environment variables are missing, `POST /api/contact` returns **`503 NOT_CONFIGURED`** honestly rather than pretending delivery succeeded, and the UI surfaces a direct `mailto:` draft fallback.

---

## Privacy & Security

- Zero private phone numbers in source code, metadata, vCard exports, or `resume.pdf`.
- Uploaded PDFs inside the Resume Scanner stay **100% local in the browser** (`Blob` preview, validated `%PDF-` header, 5 MB cap) and are never sent to any server.
- Security headers enforced via `vercel.json`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- `.env*` (except `.env.example`) and `.vercel` are excluded in `.gitignore`.
