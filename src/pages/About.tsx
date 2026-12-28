import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// Code-split self-hosted Instrument Serif & Plus Jakarta Sans strictly inside /about
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';

import { profile } from '@/data/profile';
import { experienceEntries } from '@/data/experience';
import { extendedSkills, geminiAntiGravityNodes } from '@/data/skills';
import { getProjectBySlug } from '@/data/projects';
import { ASSETS } from '@/data/assets';
import { ABOUT_COPY } from '@/data/aboutCopy';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';
import { SectionNav } from '@/components/SectionNav';
import { RouteMeta } from '@/components/RouteMeta';
import { SoundToggle } from '@/components/SoundToggle';
import { Noise } from '@/components/react-bits/Noise';
import { Magnet } from '@/components/react-bits/Magnet';
import { ProfileSpotlightCard } from '@/components/ProfileSpotlightCard';
import { TerminalRain } from '@/components/TerminalRain';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const ABOUT_PAGE_STICKERS = [
  {
    sticker: STICKER_CATALOG.clock0901,
    anchor: { xPct: 0.91, yPct: 0.21 },
    flyFrom: { x: 200, y: -60 },
    flyDelay: 0.14,
    width: 138,
    rotate: 8,
  },
  {
    sticker: STICKER_CATALOG.webgl3d,
    anchor: { xPct: 0.08, yPct: 0.44 },
    flyFrom: { x: -200, y: 0 },
    flyDelay: 0.26,
    width: 140,
    rotate: -7,
  },
  {
    sticker: STICKER_CATALOG.blackAsterisk,
    anchor: { xPct: 0.93, yPct: 0.78 },
    flyFrom: { x: 160, y: 70 },
    flyDelay: 0.34,
    width: 78,
    rotate: 12,
  },
  {
    sticker: STICKER_CATALOG.sparkleViolet,
    anchor: { xPct: 0.07, yPct: 0.89 },
    flyFrom: { x: -160, y: 80 },
    flyDelay: 0.42,
    width: 78,
    rotate: -14,
  },
];
import {
  BlurRevealText,
  InkGradientText,
  MetricTick,
  RotatingPhrase,
  TamilAwareScramble,
  TypewriterReadout,
} from '@/components/EditorialText';

const DISPLAY_FONT = '"Instrument Serif", Georgia, serif';
const BODY_FONT = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

export function AboutPage() {
  const { play } = useAudio();
  const [activeNodeId, setActiveNodeId] = useState(geminiAntiGravityNodes[0].id);
  const activeNodeMeta =
    geminiAntiGravityNodes.find((n) => n.id === activeNodeId) ?? geminiAntiGravityNodes[0];
  const activeNodeCopy =
    ABOUT_COPY.agNodes.find((n) => n.id === activeNodeMeta.id) ?? ABOUT_COPY.agNodes[0];

  const pageStyle = {
    fontFamily: BODY_FONT,
    '--rain-primary': '#9D7BFF',
    '--rain-lead': '#FFD6F5',
  } as CSSProperties;

  return (
    <div
      data-theme="about"
      className="relative min-h-screen overflow-x-clip bg-[#0A0A0A] text-[#f5f0fa]"
      style={pageStyle}
    >
      {/* Clean default Terminal Rain background */}
      <div className="fixed inset-0 z-0">
        <TerminalRain className="h-full w-full" />
      </div>

      {/* Subtle readability vignette keeping surrounding rain luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 42%, rgba(10,10,10,0.46) 0%, rgba(10,10,10,0.16) 72%, rgba(10,10,10,0.44) 100%)',
        }}
      />

      <Noise opacity={0.04} />
      <RouteMeta title={ABOUT_COPY.metaTitle} description={ABOUT_COPY.metaDesc} />
      <SectionNav tone="dark" />
      <SoundToggle tone="dark" />

      <main className="relative z-[2] mx-auto max-w-[1320px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        {/* Minimal Issue Eyebrow */}
        <div className="mb-8 border-b border-[#FFD6F5]/14 pb-4">
          <span
            className="text-[0.7rem] font-bold uppercase tracking-[0.2em]"
            style={{ fontFamily: MONO_FONT }}
          >
            <InkGradientText tone="dark">{ABOUT_COPY.issueEyebrow}</InkGradientText>
          </span>
        </div>

        {/* Clean Split Hero */}
        <header className="grid gap-10 pb-16 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex max-w-full items-center overflow-hidden border border-[#9D7BFF]/35 bg-[#0b0910]/82 px-3.5 py-2 backdrop-blur-sm">
              <TypewriterReadout
                lines={ABOUT_COPY.terminalLines}
                className="truncate text-[0.72rem] text-[#FFD6F5]"
                style={{ fontFamily: MONO_FONT }}
              />
            </div>

            <h1
              className="text-[clamp(3.2rem,6.6vw,5.6rem)] font-normal leading-[0.98] tracking-[-0.02em] text-[#fff9fd]"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              <BlurRevealText text={ABOUT_COPY.headlineLead} />{' '}
              <span className="italic text-[#FFD6F5]">
                <BlurRevealText text={ABOUT_COPY.headlineAccent} delayBase={0.22} />
              </span>
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-y border-[#FFD6F5]/15 bg-[#0b0910]/78 px-4 py-3 backdrop-blur-md">
              <span
                className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#9D7BFF]"
                style={{ fontFamily: MONO_FONT }}
              >
                {ABOUT_COPY.focusPrefix} →
              </span>
              <RotatingPhrase
                phrases={ABOUT_COPY.rotatingFocus}
                className="text-sm font-medium text-[#FFD6F5] sm:text-base"
                style={{ fontFamily: MONO_FONT }}
              />
            </div>

            <div className="mt-6 border border-[#FFD6F5]/14 bg-[#0b0910]/82 p-6 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.92)] backdrop-blur-md sm:p-7">
              <p className="max-w-[60ch] text-[0.98rem] font-normal leading-[1.78] text-[#d5cee3] sm:text-[1.06rem]">
                {ABOUT_COPY.body}
              </p>

              <blockquote
                className="mt-6 border-l-2 border-[#9D7BFF] pl-5 text-[1.55rem] italic leading-[1.28] text-[#FFD6F5] sm:text-[1.9rem]"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                &ldquo;{ABOUT_COPY.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnet strength={0.18}>
                <Link
                  to="/work"
                  onClick={() => play('click')}
                  className="inline-flex min-h-[46px] items-center border border-[#9D7BFF] bg-[#9D7BFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#090612] transition-colors hover:border-[#FFD6F5] hover:bg-[#FFD6F5]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  {ABOUT_COPY.primaryCta}
                </Link>
              </Magnet>
              <Magnet strength={0.18}>
                <Link
                  to="/contact"
                  onClick={() => play('click')}
                  className="inline-flex min-h-[46px] items-center border border-[#FFD6F5]/30 bg-[#0b0910]/82 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFD6F5] backdrop-blur-sm transition-colors hover:border-[#9D7BFF] hover:text-[#9D7BFF]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  {ABOUT_COPY.secondaryCta}
                </Link>
              </Magnet>
              <a
                href={profile.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="inline-flex min-h-[46px] items-center border border-[#FFD6F5]/20 bg-[#0b0910]/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#b4a9c9] transition-colors hover:border-[#FFD6F5] hover:text-[#FFD6F5]"
                style={{ fontFamily: MONO_FONT }}
              >
                LeetCode ↗
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:items-end">
            <ProfileSpotlightCard
              theme="dark"
              spotlightColor="#7c3aed"
              avatarSrc={ASSETS.portraits.aboutStudioAi.w640}
              avatarAlt="Editorial portrait of Jagetheswaren K. in a dark charcoal overshirt"
              name={profile.name}
              role={ABOUT_COPY.cardRole}
              tags={['Python', 'Three.js']}
              stats={ABOUT_COPY.cardStats}
              primaryLabel={ABOUT_COPY.cardPrimaryLabel}
              primaryTo="/contact"
              secondaryLabel={ABOUT_COPY.cardSecondaryLabel}
              secondaryHref={profile.contactHubUrl}
              secondaryIcon="github"
              shareValue={typeof window !== 'undefined' ? window.location.href : profile.contactHubUrl}
              shareLabel="Copy About page link"
            />
          </div>
        </header>

        {/* Factual Count Strip */}
        <section
          aria-label="Page summary counts"
          className="grid grid-cols-2 gap-4 border-y border-[#FFD6F5]/14 bg-[#0b0910]/78 px-6 py-6 backdrop-blur-md sm:grid-cols-4"
        >
          <MetricTick value={ABOUT_COPY.pillars.length} label={ABOUT_COPY.metricLabels.pillars} />
          <MetricTick value={extendedSkills.length} label={ABOUT_COPY.metricLabels.tools} />
          <MetricTick value={geminiAntiGravityNodes.length} label={ABOUT_COPY.metricLabels.workflows} />
          <MetricTick value={ABOUT_COPY.education.length} label={ABOUT_COPY.metricLabels.education} />
        </section>

        {/* Ruled Editorial Disciplines Strip */}
        <section aria-labelledby="pillars-heading" className="pb-16 pt-16">
          <div className="mb-8">
            <p
              className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#9D7BFF]"
              style={{ fontFamily: MONO_FONT }}
            >
              <TamilAwareScramble text={ABOUT_COPY.pillarsEyebrow} trigger="mount" />
            </p>
            <h2
              id="pillars-heading"
              className="mt-1.5 text-[clamp(2.3rem,4.4vw,3.4rem)] font-normal leading-[1.06] text-[#fff9fd]"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              {ABOUT_COPY.pillarsHeading}
            </h2>
          </div>

          <div className="grid border border-[#FFD6F5]/14 bg-[#0b0910]/82 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_COPY.pillars.map((pillar, idx) => (
              <Link
                key={pillar.code}
                to={pillar.filterUrl}
                onClick={() => play('click')}
                onMouseEnter={() => play('hoverTick')}
                className={`group flex flex-col justify-between p-6 transition-colors hover:bg-[#9D7BFF]/12 ${
                  idx > 0 ? 'border-t border-[#FFD6F5]/12 lg:border-l lg:border-t-0' : ''
                } ${idx === 1 ? 'sm:border-l sm:border-t-0' : ''} ${
                  idx === 3 ? 'sm:border-l' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[0.62rem] font-bold tracking-[0.16em] text-[#9D7BFF]"
                      style={{ fontFamily: MONO_FONT }}
                    >
                      <TamilAwareScramble text={pillar.label} trigger="hover" />
                    </span>
                    <span
                      className="text-[0.6rem] text-[#FFD6F5]/45"
                      style={{ fontFamily: MONO_FONT }}
                    >
                      {pillar.code}
                    </span>
                  </div>
                  <h3
                    className="mt-3 text-[1.7rem] font-normal leading-[1.1] text-[#fff9fd] transition-colors group-hover:text-[#FFD6F5]"
                    style={{ fontFamily: DISPLAY_FONT }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#b4a9c9]">
                    {pillar.summary}
                  </p>
                </div>
                <span
                  className="mt-5 inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#9D7BFF] transition-transform group-hover:translate-x-1 group-hover:text-[#FFD6F5]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  /work →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Dedicated Featured Capability: Gemini Anti-Gravity Interactive Matrix */}
        <section
          id="gemini-anti-gravity"
          aria-labelledby="ag-heading"
          className="scroll-mt-24 border-t border-[#FFD6F5]/14 pb-16 pt-14"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[0.68rem] font-bold uppercase tracking-[0.18em]"
                style={{ fontFamily: MONO_FONT }}
              >
                <InkGradientText tone="dark">{ABOUT_COPY.agEyebrow}</InkGradientText>
              </p>
              <h2
                id="ag-heading"
                className="mt-2 text-[clamp(2.4rem,4.6vw,3.6rem)] font-normal leading-[1.04] text-[#fff9fd]"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                {ABOUT_COPY.agHeading}
              </h2>
            </div>
            <p
              className="text-[0.66rem] uppercase tracking-[0.12em] text-[#b4a9c9]"
              style={{ fontFamily: MONO_FONT }}
            >
              {ABOUT_COPY.agHint}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {geminiAntiGravityNodes.map((node) => {
                const nodeCopy =
                  ABOUT_COPY.agNodes.find((n) => n.id === node.id) ?? ABOUT_COPY.agNodes[0];
                const selected = node.id === activeNodeMeta.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      play('click');
                      setActiveNodeId(node.id);
                    }}
                    onMouseEnter={() => play('hoverTick')}
                    className={`cursor-pointer border p-4 text-left backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9D7BFF] ${
                      selected
                        ? 'border-[#9D7BFF] bg-[#9D7BFF] text-[#090612] shadow-[0_12px_30px_-14px_rgba(157,123,255,0.65)]'
                        : 'border-[#FFD6F5]/14 bg-[#0b0910]/82 text-[#f5f0fa] hover:border-[#9D7BFF]/70'
                    }`}
                  >
                    <span
                      className={`text-[0.6rem] font-bold uppercase tracking-[0.16em] ${
                        selected ? 'text-[#090612]/75' : 'text-[#9D7BFF]'
                      }`}
                      style={{ fontFamily: MONO_FONT }}
                    >
                      {node.code}
                    </span>
                    <p
                      className="mt-1 text-[1.45rem] font-normal leading-[1.15]"
                      style={{ fontFamily: DISPLAY_FONT }}
                    >
                      {nodeCopy.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeNodeMeta.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={motionPresets.editorialSettle}
              className="flex flex-col justify-between border border-[#FFD6F5]/15 bg-[#0b0910]/86 p-6 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.92)] backdrop-blur-md sm:p-8 lg:col-span-7"
            >
              <div>
                <p
                  className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  {activeNodeMeta.code} · {ABOUT_COPY.agActiveLabel}
                </p>
                <h3
                  className="mt-2 text-[2.2rem] font-normal leading-[1.08] text-[#fff9fd] sm:text-[2.65rem]"
                  style={{ fontFamily: DISPLAY_FONT }}
                >
                  {activeNodeCopy.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#cac1db] sm:text-base">
                  {activeNodeCopy.summary}
                </p>

                <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeNodeCopy.workflowSteps.map((step, i) => (
                    <li
                      key={step}
                      className="border border-[#FFD6F5]/12 bg-[#070609]/88 p-3.5"
                    >
                      <span
                        className="text-[0.58rem] font-bold text-[#9D7BFF]"
                        style={{ fontFamily: MONO_FONT }}
                      >
                        STEP 0{i + 1}
                      </span>
                      <p className="mt-1 text-sm font-medium text-[#f5f0fa]">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 border-t border-[#FFD6F5]/12 pt-4">
                <p
                  className="text-[0.6rem] uppercase tracking-[0.14em] text-[#9d92b2]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  {ABOUT_COPY.agLinkedLabel}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeNodeMeta.linkedRepos.map((slug) => {
                    const proj = getProjectBySlug(slug);
                    return (
                      <Link
                        key={slug}
                        to={`/projects/${slug}`}
                        onClick={() => play('click')}
                        className="inline-flex min-h-[40px] items-center border border-[#FFD6F5]/25 bg-[#070609]/88 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-[#FFD6F5] transition-colors hover:border-[#9D7BFF] hover:bg-[#9D7BFF] hover:text-[#090612]"
                        style={{ fontFamily: MONO_FONT }}
                      >
                        {proj?.name ?? slug} →
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Physical Workspace Hardware Spread */}
        <section
          aria-labelledby="desk-heading"
          className="border-t border-[#FFD6F5]/14 pb-16 pt-14"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <figure className="lg:col-span-8">
              <div className="overflow-hidden border border-[#FFD6F5]/15 bg-[#0b0910]/84 p-2 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md">
                <picture>
                  <source
                    type="image/webp"
                    srcSet={`${ASSETS.hardware.deskSetup.w640} 640w, ${ASSETS.hardware.deskSetup.w1280} 1280w, ${ASSETS.hardware.deskSetup.w1920} 1920w`}
                    sizes="(max-width: 1024px) 100vw, 840px"
                  />
                  <img
                    src={ASSETS.hardware.deskSetup.w1280}
                    alt="Minimalist mechanical keyboard, matte white mouse, and black pen on a linen desk mat"
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="block aspect-[16/9] w-full object-cover"
                  />
                </picture>
              </div>
            </figure>

            <div className="border border-[#FFD6F5]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md lg:col-span-4">
              <p
                className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                style={{ fontFamily: MONO_FONT }}
              >
                {ABOUT_COPY.workspaceEyebrow}
              </p>
              <h2
                id="desk-heading"
                className="mt-2 text-[2.15rem] font-normal leading-[1.08] text-[#fff9fd]"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                {ABOUT_COPY.workspaceHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#b4a9c9]">
                {ABOUT_COPY.workspaceBody}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {extendedSkills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 border border-[#FFD6F5]/14 bg-[#070609]/92 px-2.5 py-1.5 text-[0.64rem] font-medium uppercase tracking-[0.08em] text-[#FFD6F5]"
                    style={{ fontFamily: MONO_FONT }}
                  >
                    <img src={s.icon} alt="" width={16} height={16} className="h-4 w-4" />
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Categorized Verified Technical Skills Ledger (no fabricated percentages) */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.skillsGroups.map((group) => (
              <div
                key={group.category}
                className="border border-[#FFD6F5]/14 bg-[#0b0910]/84 p-5 backdrop-blur-md"
              >
                <p
                  className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  {group.category}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#e6e0f0]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Verified Education Ledger + Typography Colophon */}
        <section
          aria-labelledby="edu-heading"
          className="grid gap-8 border-t border-[#FFD6F5]/14 pt-14 lg:grid-cols-12"
        >
          <div className="lg:col-span-9">
            <p
              className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
              style={{ fontFamily: MONO_FONT }}
            >
              {ABOUT_COPY.eduEyebrow}
            </p>
            <h2
              id="edu-heading"
              className="mt-1.5 text-[2.3rem] font-normal leading-[1.06] text-[#fff9fd]"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              {ABOUT_COPY.eduHeading}
            </h2>
            <ol className="mt-6 border border-[#FFD6F5]/14 bg-[#0b0910]/84 backdrop-blur-md">
              {ABOUT_COPY.education.map((entry, i) => (
                <li
                  key={entry.id}
                  className={`grid gap-1.5 px-5 py-5 md:grid-cols-12 md:items-baseline ${
                    i > 0 ? 'border-t border-[#FFD6F5]/12' : ''
                  }`}
                >
                  <span
                    className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#9D7BFF] md:col-span-2"
                    style={{ fontFamily: MONO_FONT }}
                  >
                    {entry.date}
                  </span>
                  <span
                    className="text-[1.6rem] font-normal leading-[1.15] text-[#fff9fd] md:col-span-6"
                    style={{ fontFamily: DISPLAY_FONT }}
                  >
                    {entry.title}
                  </span>
                  <span className="text-sm text-[#b4a9c9] md:col-span-4 md:text-right">
                    {entry.organization}
                  </span>
                </li>
              ))}
            </ol>

            {/* Verified Internships & Certifications from uploaded resume */}
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="border border-[#FFD6F5]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md">
                <p
                  className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  Internship Experience
                </p>
                <ul className="mt-4 space-y-4">
                  {experienceEntries
                    .filter((e) => e.category === 'internship')
                    .map((item) => (
                      <li key={item.id} className="border-l-2 border-[#9D7BFF]/60 pl-3.5">
                        <p className="text-sm font-semibold text-[#fff9fd]">{item.title}</p>
                        <p className="text-xs text-[#FFD6F5]/80">
                          {item.organization}
                          {item.location ? ` · ${item.location}` : ''}
                        </p>
                        {item.note && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#b4a9c9]">{item.note}</p>
                        )}
                      </li>
                    ))}
                </ul>
              </div>

              <div className="border border-[#FFD6F5]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md">
                <p
                  className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                  style={{ fontFamily: MONO_FONT }}
                >
                  Certifications &amp; Activities
                </p>
                <ul className="mt-4 space-y-3">
                  {experienceEntries
                    .filter((e) => e.category === 'hackathon' || e.category === 'activity')
                    .map((item) => (
                      <li key={item.id} className="border-l-2 border-[#FFD6F5]/40 pl-3.5">
                        <p className="text-sm font-semibold text-[#fff9fd]">{item.title}</p>
                        <p className="text-xs text-[#b4a9c9]">
                          {item.organization} · {item.date}
                        </p>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="flex flex-col justify-between border border-[#FFD6F5]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md lg:col-span-3">
            <div>
              <p
                className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#9D7BFF]"
                style={{ fontFamily: MONO_FONT }}
              >
                <TamilAwareScramble text={ABOUT_COPY.colophonTitle} trigger="hover" />
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#b4a9c9]">
                {ABOUT_COPY.colophonBody}
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3 border-t border-[#FFD6F5]/12 pt-4">
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-full bg-[#9D7BFF] ring-1 ring-white/20" />
                <span className="font-mono text-[0.6rem] uppercase text-[#f5f0fa]">#9D7BFF</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-full bg-[#FFD6F5] ring-1 ring-white/20" />
                <span className="font-mono text-[0.6rem] uppercase text-[#f5f0fa]">#FFD6F5</span>
              </div>
            </div>
          </aside>
        </section>
      </main>

      {/* Full-page free-dragging stickers confined strictly to /about */}
      <FreeStickerLayer scopeKey="about" stickers={ABOUT_PAGE_STICKERS} zClassName="z-[15]" visibilityClassName="hidden xl:block" />
    </div>
  );
}
