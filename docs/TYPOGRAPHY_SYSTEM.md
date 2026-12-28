# Typography System

All fonts are self-hosted via `@fontsource` (SIL Open Font License 1.1) — zero external Google Fonts requests, zero FOUT/CLS layout shift.

## Font Families & Roles

| Role | Family | Weights Loaded | Used On |
| --- | --- | --- | --- |
| **Editorial Display** | `Fraunces` | `700`, `900` | `/`, `/about`, `/projects/:slug` section titles, mail name, dossier headings |
| **Hero Poster** | `Archivo Black` | `400` | Giant bouncing `PORTFOLIO` letterform in Scene 2 |
| **Brutalist / Architectural Display** | `Space Grotesk` | `500`, `700` | `/work` (`Selected Work`) and `/contact` (`Reach Out Directly`) |
| **Body & UI Prose** | `Inter` | `400`, `500` | Paragraphs, case-study narratives, forms, descriptions |
| **Technical Metadata (Desk/About)** | `JetBrains Mono` | `400`, `500`, `700` | Labels, tape strips, index counters (`01 / 17`), education dates, ID microtext |
| **Technical Metadata (Work/Contact)** | `IBM Plex Mono` | `400`, `500` | Tabular archive indices, primary language shares (`tabular-nums`), form labels |

## Scale Rules
- Display Hero: `clamp(2.8rem, 7vw, 5.8rem)`, tight tracking (`-0.03em` to `-0.04em`), `line-height: 0.94–1.02`
- Section Titles: `clamp(1.75rem, 3.6vw, 3rem)`, `line-height: 1.05`
- Body Copy: `0.95rem–1.06rem`, `line-height: 1.65–1.7`, measure `54–62ch`
- Mono Metadata: `0.62rem–0.72rem`, uppercase, `letter-spacing: 0.1em–0.18em`, `font-variant-numeric: tabular-nums`
- Minimum Mobile Stability: `DecryptedText` eyebrow labels reserve single-line height (`min-h-[2.2em]` on `<= 360px` wrap) so character scrambling never shifts headings vertically.
