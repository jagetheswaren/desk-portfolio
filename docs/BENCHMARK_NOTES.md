# Phase 2 — Gallery Benchmarking Notes

Benchmarked current high-craft editorial and developer portfolios across **Awwwards (Site of the Day)**, **Godly / Recent**, **SiteInspire**, and **Lapa Ninja** (via curated design research and editorial typography standards).

## Key Patterns Adopted (Human-Crafted, Zero AI Slop)

1. **Typography as Architecture**
   - High-contrast display serif (*Fraunces*) paired with neutral grotesque (*Inter*) and crisp geometric/tabular monospace (*Space Grotesk*, *IBM Plex Mono*, *JetBrains Mono*).
   - Generous line heights (`1.5–1.65`) for body copy, tight negative tracking (`-0.03em` to `-0.045em`) for large headlines, and `tabular-nums` for archive counts, timestamps, and metrics.

2. **Per-Page Tonal Shifts Within One Cohesive Brand**
   - `/` (**Home / Archival Desk**): Warm cotton paper (`#F4F1EA`), cobalt self-healing mat (`#1F4FD8`), restrained lime tear edge (`#9AD12E`).
   - `/work` (**Swiss Brutalist Contact Sheet**): Deep matte charcoal (`#0E0E10`), crisp 1px hairlines (`#26262A`), high-legibility bone ink (`#EDEDEA`), signal vermilion accent (`#D94E28`).
   - `/about` (**Warm Tactile Magazine Spread**): Linen parchment (`#F6F0E4`), forest editorial ink (`#2E5A4C`), split-column photographic pacing with film grain.
   - `/contact` (**Executive Stationery Dispatch**): Crisp cotton off-white (`#F2F0EC`), sharp letterpress hairline borders, pure `#FFFFFF` dispatch card, fountain-blue accent (`#1F4FD8`).

3. **Intentional Asymmetry & Structural Hairlines**
   - Replace uniform 3-column bento grids with asymmetric 12-column spreads, sticky filter headers, and clean `1px solid` rules rather than rounded glowing boxes.
   - Use generous whitespace around portraits, pull quotes, and case-study metadata strips.

4. **Restrained, Physics-Grounded Motion**
   - Most elements stay calmly still so motion feels deliberate.
   - Reserve springs (`stiffness: 300–520, damping: 22–28`) for direct interactions: magnetic buttons, folder hover tilt, contact-sheet thumbnail preview, route transitions, and the Rapier 3D lanyard badge swing.
   - Strictly respect `prefers-reduced-motion: reduce`.

5. **Banned Patterns Enforced**
   - Zero purple/indigo-to-cyan gradients, zero neon glow cards, zero `backdrop-filter` glassmorphic grids, zero floating decorative blobs, zero generic buzzword hero copy.
