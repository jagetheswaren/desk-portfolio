import { useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';

// Code-split self-hosted Tamil webfonts strictly inside /about (zero impact on other routes)
import '@fontsource/noto-sans-tamil/400.css';
import '@fontsource/noto-sans-tamil/500.css';
import '@fontsource/noto-sans-tamil/700.css';

import { profile } from '@/data/profile';
import { extendedSkills, geminiAntiGravityNodes } from '@/data/skills';
import { getProjectBySlug } from '@/data/projects';
import { ASSETS } from '@/data/assets';
import { ABOUT_COPY, type AboutLang } from '@/data/aboutCopy';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';
import { SectionNav } from '@/components/SectionNav';
import { RouteMeta } from '@/components/RouteMeta';
import { SoundToggle } from '@/components/SoundToggle';
import { Noise } from '@/components/react-bits/Noise';
import { Magnet } from '@/components/react-bits/Magnet';
import { ProfileSpotlightCard } from '@/components/ProfileSpotlightCard';
import { TerminalRain, type TerminalRainHandle } from '@/components/TerminalRain';
import {
  BlurRevealText,
  InkGradientText,
  MetricTick,
  RotatingPhrase,
  TamilAwareScramble,
  TypewriterReadout,
} from '@/components/EditorialText';

type RainPaletteKey = 'violet' | 'cyan';

const RAIN_PALETTES: Record<
  RainPaletteKey,
  { colors: [string, string]; label: string; labelTa: string; primary: string; lead: string }
> = {
  violet: {
    colors: ['#9D7BFF', '#FFD6F5'],
    label: 'Violet',
    labelTa: 'ஊதா',
    primary: '#9D7BFF',
    lead: '#FFD6F5',
  },
  cyan: {
    colors: ['#26afff', '#E8FFF0'],
    label: 'Cyan',
    labelTa: 'சியான்',
    primary: '#26afff',
    lead: '#E8FFF0',
  },
};

const TAMIL_RAIN_GLYPHS =
  'அஆஇஈஉஊஎஏஐஒஓஔகஙசஞடணதநபமயரலவழளறனஜஷஸஹ0123456789ABCDEF0123456789ABCDEF';

export function AboutPage() {
  const { play } = useAudio();
  const rainRef = useRef<TerminalRainHandle | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const lang: AboutLang = searchParams.get('lang') === 'ta' ? 'ta' : 'en';
  const copy = ABOUT_COPY[lang];
  const isTamil = lang === 'ta';

  const [paletteKey, setPaletteKey] = useState<RainPaletteKey>('violet');
  const palette = RAIN_PALETTES[paletteKey];
  const [paused, setPaused] = useState(false);
  const [bulletTime, setBulletTime] = useState(true);
  const [activeNodeId, setActiveNodeId] = useState(geminiAntiGravityNodes[0].id);
  const activeNodeMeta =
    geminiAntiGravityNodes.find((n) => n.id === activeNodeId) ?? geminiAntiGravityNodes[0];
  const activeNodeCopy =
    copy.agNodes.find((n) => n.id === activeNodeMeta.id) ?? copy.agNodes[0];

  const switchLang = (next: AboutLang) => {
    if (next === lang) return;
    play('click');
    const updated = new URLSearchParams(searchParams);
    if (next === 'ta') updated.set('lang', 'ta');
    else updated.delete('lang');
    setSearchParams(updated, { replace: true });
  };

  const displayFont = isTamil
    ? '"Noto Sans Tamil", "Nirmala UI", sans-serif'
    : 'var(--page-font-display)';
  const bodyFont = isTamil
    ? '"Noto Sans Tamil", "Nirmala UI", "Inter", sans-serif'
    : '"Inter", "Noto Sans Tamil", sans-serif';

  const pageVars = {
    fontFamily: bodyFont,
    '--rain-primary': palette.primary,
    '--rain-lead': palette.lead,
  } as CSSProperties;

  return (
    <div
      data-theme="about"
      lang={lang}
      className="relative min-h-screen overflow-x-clip bg-[#070609] text-[#f5f0fa]"
      style={pageVars}
    >
      {/* Full-bleed film-title Terminal Rain matching reference video cadence & glow */}
      <div className="fixed inset-0 z-0">
        <TerminalRain
          ref={rainRef}
          colors={palette.colors}
          backgroundColor="#070609"
          mode="auto"
          glyphs={TAMIL_RAIN_GLYPHS}
          fontFamily='"Noto Sans Tamil", "Nirmala UI", "JetBrains Mono", monospace'
          glyphSize={15}
          spacing={1.0}
          density={0.72}
          trail={24}
          speed={1}
          variance={0.52}
          angle={0}
          shuffle={0.35}
          mirror={false}
          depth={0.7}
          glow={0.95}
          intensity={1}
          interactive
          bulletTime={bulletTime}
          slowRadius={175}
          slowStrength={0.68}
          clickBurst
          burstSize={1.25}
          paused={paused}
          quality={1}
          className="h-full w-full"
        />
      </div>

      {/* Gentle readability veil letting outer & mid columns glow richly */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 42%, rgba(7,6,9,0.44) 0%, rgba(7,6,9,0.16) 72%, rgba(7,6,9,0.42) 100%)',
        }}
      />

      <Noise opacity={0.04} />
      <RouteMeta title={copy.metaTitle} description={copy.metaDesc} />
      <SectionNav tone="dark" />
      <SoundToggle tone="dark" />

      <main className="relative z-[2] mx-auto max-w-[1320px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        {/* Top Masthead Controls: Issue label + bilingual chip + EN / தமிழ் toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rain-lead)]/15 pb-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              className="text-[0.7rem] font-bold uppercase tracking-[0.18em]"
              style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
            >
              <InkGradientText tone="dark">{copy.issueEyebrow}</InkGradientText>
            </span>
            <span className="hidden h-3 w-px bg-[var(--rain-lead)]/20 sm:inline-block" aria-hidden="true" />
            <span
              className="inline-flex items-center gap-1.5 border border-[var(--rain-primary)]/45 bg-[#0b0910]/82 px-2.5 py-1 text-[0.68rem] font-medium text-[var(--rain-lead)] backdrop-blur-sm"
              style={{ fontFamily: '"Noto Sans Tamil", "Nirmala UI", "JetBrains Mono", sans-serif' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--rain-primary)]" aria-hidden="true" />
              {copy.bilingualBadge}
            </span>
          </div>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex border border-[var(--rain-lead)]/22 bg-[#0b0910]/88 p-0.5 backdrop-blur-sm"
          >
            {(['en', 'ta'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => switchLang(code)}
                  className={`min-h-[36px] cursor-pointer px-3.5 text-[0.72rem] font-bold tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--rain-primary)] ${
                    active
                      ? 'bg-[var(--rain-primary)] text-[#090612]'
                      : 'bg-transparent text-[#dcd4eb] hover:bg-[var(--rain-lead)]/12 hover:text-[var(--rain-lead)]'
                  }`}
                  style={{
                    fontFamily:
                      code === 'ta'
                        ? '"Noto Sans Tamil", "Nirmala UI", sans-serif'
                        : 'var(--page-font-mono)',
                  }}
                >
                  {code === 'en' ? 'EN' : 'தமிழ்'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Redesigned Dark Split Hero */}
        <header className="grid gap-10 pb-16 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            {/* Terminal Typewriter Readout */}
            <div className="mb-4 inline-flex max-w-full items-center overflow-hidden border border-[var(--rain-primary)]/35 bg-[#0b0910]/82 px-3.5 py-2 backdrop-blur-sm">
              <TypewriterReadout
                lines={copy.terminalLines}
                className="truncate text-[0.72rem] text-[var(--rain-lead)]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              />
            </div>

            <h1
              className={`font-black text-[#fff9fd] ${
                isTamil
                  ? 'text-[clamp(1.75rem,3.05vw,2.55rem)] leading-[1.28] tracking-[-0.005em]'
                  : 'text-[clamp(2.55rem,5.2vw,4.45rem)] leading-[1.02] tracking-[-0.03em]'
              }`}
              style={{ fontFamily: displayFont }}
            >
              <BlurRevealText key={lang} text={copy.headline} />
            </h1>

            {/* Dynamic Rotating Focus Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-[var(--rain-lead)]/16 bg-[#0b0910]/78 px-4 py-3 backdrop-blur-md">
              <span
                className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--rain-primary)]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                {copy.focusPrefix} →
              </span>
              <RotatingPhrase
                phrases={copy.rotatingFocus}
                className="text-sm font-semibold text-[var(--rain-lead)] sm:text-base"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              />
            </div>

            {/* Smoked obsidian reading plate */}
            <div className="mt-6 border border-[var(--rain-lead)]/14 bg-[#0b0910]/82 p-6 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.92)] backdrop-blur-md sm:p-7">
              <p
                className={`max-w-[62ch] text-[#d5cee3] ${
                  isTamil ? 'text-[0.98rem] leading-[1.9] sm:text-[1.05rem]' : 'text-base leading-[1.72] sm:text-lg'
                }`}
              >
                {copy.body}
              </p>

              <blockquote
                className={`mt-6 border-l-[3px] border-[var(--rain-primary)] pl-5 text-[var(--rain-lead)] ${
                  isTamil
                    ? 'text-base font-medium leading-[1.8] sm:text-lg'
                    : 'text-xl font-bold italic leading-snug sm:text-[1.35rem]'
                }`}
                style={{ fontFamily: displayFont }}
              >
                &ldquo;{copy.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnet strength={0.18}>
                <Link
                  to="/work"
                  onClick={() => play('click')}
                  className="inline-flex min-h-[46px] items-center border border-[var(--rain-primary)] bg-[var(--rain-primary)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#090612] transition-colors hover:border-[var(--rain-lead)] hover:bg-[var(--rain-lead)]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.primaryCta}
                </Link>
              </Magnet>
              <Magnet strength={0.18}>
                <Link
                  to="/contact"
                  onClick={() => play('click')}
                  className="inline-flex min-h-[46px] items-center border border-[var(--rain-lead)]/30 bg-[#0b0910]/82 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--rain-lead)] backdrop-blur-sm transition-colors hover:border-[var(--rain-primary)] hover:text-[var(--rain-primary)]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.secondaryCta}
                </Link>
              </Magnet>
            </div>
          </div>

          {/* Right Column: Unified Dark Spotlight Profile Card + Rain Controls & Palette Switch */}
          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <ProfileSpotlightCard
              theme="dark"
              spotlightColor={paletteKey === 'violet' ? '#7c3aed' : '#26afff'}
              avatarSrc={ASSETS.portraits.aboutStudioAi.w640}
              avatarAlt="Editorial portrait of Jagetheswaren K. in a dark charcoal overshirt"
              name={isTamil ? 'ஜெகதீஸ்வரன் கே.' : profile.name}
              role={copy.cardRole}
              tags={['Python', 'Three.js']}
              stats={copy.cardStats}
              primaryLabel={copy.cardPrimaryLabel}
              primaryTo="/contact"
              secondaryLabel={copy.cardSecondaryLabel}
              secondaryHref={profile.contactHubUrl}
              secondaryIcon="github"
              shareValue={typeof window !== 'undefined' ? window.location.href : profile.contactHubUrl}
              shareLabel="Copy About page link"
            />

            {/* Live interactive Terminal Rain control strip */}
            <div className="w-full max-w-[330px] border border-[var(--rain-lead)]/16 bg-[#0b0910]/84 p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 pb-2.5">
                <span
                  className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-[#c3b9d6]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.locationStamp}
                </span>
                {/* Live Violet / Cyan swatch switcher */}
                <div className="flex items-center gap-1" role="group" aria-label="Rain color palette">
                  {(['violet', 'cyan'] as const).map((key) => {
                    const p = RAIN_PALETTES[key];
                    const active = paletteKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          play('click');
                          setPaletteKey(key);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 border px-1.5 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.06em] transition-colors ${
                          active
                            ? 'border-[var(--rain-lead)]/70 bg-white/10 text-[#fff9fd]'
                            : 'border-white/12 bg-transparent text-[#9d92b2] hover:border-white/35'
                        }`}
                        style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.primary }} />
                        {isTamil ? p.labelTa : p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-[var(--rain-lead)]/12 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    play('click');
                    rainRef.current?.burst(0.5, 0.25);
                  }}
                  className="min-h-[34px] cursor-pointer border border-[var(--rain-primary)]/55 bg-[var(--rain-primary)]/18 px-2 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-[var(--rain-lead)] transition-colors hover:bg-[var(--rain-primary)] hover:text-[#090612]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.rainControls.burst}
                </button>
                <button
                  type="button"
                  aria-pressed={paused}
                  onClick={() => {
                    play('click');
                    setPaused((p) => !p);
                  }}
                  className={`min-h-[34px] cursor-pointer border px-2 text-[0.62rem] font-bold uppercase tracking-[0.08em] transition-colors ${
                    paused
                      ? 'border-[var(--rain-lead)] bg-[var(--rain-lead)] text-[#090612]'
                      : 'border-[var(--rain-lead)]/22 bg-transparent text-[#d5cee3] hover:border-[var(--rain-primary)]'
                  }`}
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {paused ? copy.rainControls.resume : copy.rainControls.pause}
                </button>
                <button
                  type="button"
                  aria-pressed={bulletTime}
                  onClick={() => {
                    play('click');
                    setBulletTime((b) => !b);
                  }}
                  className={`min-h-[34px] cursor-pointer border px-1.5 text-[0.58rem] font-bold uppercase tracking-[0.05em] transition-colors ${
                    bulletTime
                      ? 'border-[var(--rain-primary)]/60 bg-[var(--rain-primary)]/20 text-[var(--rain-primary)]'
                      : 'border-[var(--rain-lead)]/22 bg-transparent text-[#9d92b2] hover:border-[var(--rain-primary)]'
                  }`}
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.rainControls.bulletTime}
                </button>
              </div>
              <p
                className="mt-2.5 text-center text-[0.56rem] tracking-[0.06em] text-[#9d92b2]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                {copy.rainControls.hint}
              </p>
            </div>
          </div>
        </header>

        {/* Factual Count Ticker Row (derived strictly from live array lengths) */}
        <section
          aria-label="Page summary counts"
          className="grid grid-cols-2 gap-4 border-y border-[var(--rain-lead)]/15 bg-[#0b0910]/78 px-6 py-6 backdrop-blur-md sm:grid-cols-4"
        >
          <MetricTick value={copy.pillars.length} label={copy.metricLabels.pillars} />
          <MetricTick value={extendedSkills.length} label={copy.metricLabels.tools} />
          <MetricTick value={geminiAntiGravityNodes.length} label={copy.metricLabels.workflows} />
          <MetricTick value={copy.education.length} label={copy.metricLabels.education} />
        </section>

        {/* Ruled Editorial Disciplines Strip */}
        <section aria-labelledby="pillars-heading" className="pb-16 pt-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[var(--rain-primary)]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                <TamilAwareScramble text={copy.pillarsEyebrow} lang={lang} trigger="mount" />
              </p>
              <h2
                id="pillars-heading"
                className={`mt-1.5 font-black text-[#fff9fd] ${
                  isTamil ? 'text-2xl leading-[1.35] sm:text-3xl' : 'text-[clamp(1.7rem,3vw,2.45rem)] tracking-[-0.025em]'
                }`}
                style={{ fontFamily: displayFont }}
              >
                {copy.pillarsHeading}
              </h2>
            </div>
          </div>

          <div className="grid border border-[var(--rain-lead)]/14 bg-[#0b0910]/82 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4">
            {copy.pillars.map((pillar, idx) => (
              <Link
                key={pillar.code}
                to={pillar.filterUrl}
                onClick={() => play('click')}
                onMouseEnter={() => play('hoverTick')}
                className={`group flex flex-col justify-between p-6 transition-colors hover:bg-[var(--rain-primary)]/12 ${
                  idx > 0 ? 'border-t border-[var(--rain-lead)]/12 lg:border-l lg:border-t-0' : ''
                } ${idx === 1 ? 'sm:border-l sm:border-t-0' : ''} ${
                  idx === 3 ? 'sm:border-l' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[0.62rem] font-bold tracking-[0.16em] text-[var(--rain-primary)]"
                      style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                    >
                      <TamilAwareScramble text={pillar.label} lang={lang} trigger="hover" />
                    </span>
                    <span
                      className="text-[0.6rem] text-[var(--rain-lead)]/45"
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      {pillar.code}
                    </span>
                  </div>
                  <h3
                    className={`mt-3 font-bold text-[#fff9fd] transition-colors group-hover:text-[var(--rain-lead)] ${
                      isTamil ? 'text-base leading-[1.5]' : 'text-lg leading-snug'
                    }`}
                    style={{ fontFamily: displayFont }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    className={`mt-2 text-[#b4a9c9] ${
                      isTamil ? 'text-[0.86rem] leading-[1.78]' : 'text-sm leading-relaxed'
                    }`}
                  >
                    {pillar.summary}
                  </p>
                </div>
                <span
                  className="mt-5 inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[var(--rain-primary)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--rain-lead)]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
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
          className="scroll-mt-24 border-t border-[var(--rain-lead)]/14 pb-16 pt-14"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[0.68rem] font-bold uppercase tracking-[0.18em]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                <InkGradientText tone="dark">{copy.agEyebrow}</InkGradientText>
              </p>
              <h2
                id="ag-heading"
                className={`mt-2 font-black text-[#fff9fd] ${
                  isTamil
                    ? 'text-[clamp(1.6rem,3vw,2.45rem)] leading-[1.35]'
                    : 'text-[clamp(1.9rem,3.6vw,3rem)] tracking-[-0.025em]'
                }`}
                style={{ fontFamily: displayFont }}
              >
                {copy.agHeading}
              </h2>
            </div>
            <p
              className="text-[0.68rem] uppercase tracking-[0.12em] text-[#b4a9c9]"
              style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
            >
              {copy.agHint}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {geminiAntiGravityNodes.map((node) => {
                const nodeCopy = copy.agNodes.find((n) => n.id === node.id) ?? copy.agNodes[0];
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
                    className={`cursor-pointer border p-4 text-left backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--rain-primary)] ${
                      selected
                        ? 'border-[var(--rain-primary)] bg-[var(--rain-primary)] text-[#090612] shadow-[0_12px_30px_-14px_rgba(157,123,255,0.65)]'
                        : 'border-[var(--rain-lead)]/14 bg-[#0b0910]/82 text-[#f5f0fa] hover:border-[var(--rain-primary)]/70'
                    }`}
                  >
                    <span
                      className={`text-[0.6rem] font-bold uppercase tracking-[0.16em] ${
                        selected ? 'text-[#090612]/75' : 'text-[var(--rain-primary)]'
                      }`}
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      {node.code}
                    </span>
                    <p
                      className={`mt-1 font-bold ${
                        isTamil ? 'text-[0.95rem] leading-[1.55]' : 'text-base leading-snug'
                      }`}
                      style={{ fontFamily: displayFont }}
                    >
                      {nodeCopy.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={`${lang}-${activeNodeMeta.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={motionPresets.editorialSettle}
              className="flex flex-col justify-between border border-[var(--rain-lead)]/15 bg-[#0b0910]/86 p-6 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.92)] backdrop-blur-md sm:p-8 lg:col-span-7"
            >
              <div>
                <p
                  className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[var(--rain-primary)]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {activeNodeMeta.code} · {copy.agActiveLabel}
                </p>
                <h3
                  className={`mt-2 font-black text-[#fff9fd] ${
                    isTamil ? 'text-xl leading-[1.4] sm:text-2xl' : 'text-2xl sm:text-3xl'
                  }`}
                  style={{ fontFamily: displayFont }}
                >
                  {activeNodeCopy.title}
                </h3>
                <p
                  className={`mt-3 text-[#cac1db] ${
                    isTamil ? 'text-[0.95rem] leading-[1.85]' : 'text-sm leading-relaxed sm:text-base'
                  }`}
                >
                  {activeNodeCopy.summary}
                </p>

                <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeNodeCopy.workflowSteps.map((step, i) => (
                    <li
                      key={step}
                      className="border border-[var(--rain-lead)]/12 bg-[#070609]/88 p-3.5"
                    >
                      <span
                        className="text-[0.58rem] font-bold text-[var(--rain-primary)]"
                        style={{ fontFamily: 'var(--page-font-mono)' }}
                      >
                        STEP 0{i + 1}
                      </span>
                      <p className={`mt-1 font-medium text-[#f5f0fa] ${isTamil ? 'text-[0.88rem] leading-[1.65]' : 'text-sm'}`}>
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 border-t border-[var(--rain-lead)]/12 pt-4">
                <p
                  className="text-[0.6rem] uppercase tracking-[0.14em] text-[#9d92b2]"
                  style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                >
                  {copy.agLinkedLabel}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeNodeMeta.linkedRepos.map((slug) => {
                    const proj = getProjectBySlug(slug);
                    return (
                      <Link
                        key={slug}
                        to={`/projects/${slug}`}
                        onClick={() => play('click')}
                        className="inline-flex min-h-[40px] items-center border border-[var(--rain-lead)]/25 bg-[#070609]/88 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-[var(--rain-lead)] transition-colors hover:border-[var(--rain-primary)] hover:bg-[var(--rain-primary)] hover:text-[#090612]"
                        style={{ fontFamily: 'var(--page-font-mono)' }}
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
          className="border-t border-[var(--rain-lead)]/14 pb-16 pt-14"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <figure className="lg:col-span-8">
              <div className="overflow-hidden border border-[var(--rain-lead)]/15 bg-[#0b0910]/84 p-2 shadow-[0_24px_56px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md">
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

            <div className="border border-[var(--rain-lead)]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md lg:col-span-4">
              <p
                className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[var(--rain-primary)]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                {copy.workspaceEyebrow}
              </p>
              <h2
                id="desk-heading"
                className={`mt-2 font-black text-[#fff9fd] ${
                  isTamil ? 'text-xl leading-[1.4] sm:text-2xl' : 'text-2xl sm:text-3xl'
                }`}
                style={{ fontFamily: displayFont }}
              >
                {copy.workspaceHeading}
              </h2>
              <p
                className={`mt-3 text-[#b4a9c9] ${
                  isTamil ? 'text-[0.9rem] leading-[1.8]' : 'text-sm leading-relaxed'
                }`}
              >
                {copy.workspaceBody}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {extendedSkills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 border border-[var(--rain-lead)]/14 bg-[#070609]/92 px-2.5 py-1.5 text-[0.64rem] font-medium uppercase tracking-[0.08em] text-[var(--rain-lead)]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    <img src={s.icon} alt="" width={16} height={16} className="h-4 w-4" />
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Verified Education Ledger + Rain Colophon */}
        <section
          aria-labelledby="edu-heading"
          className="grid gap-8 border-t border-[var(--rain-lead)]/14 pt-14 lg:grid-cols-12"
        >
          <div className="lg:col-span-9">
            <p
              className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[var(--rain-primary)]"
              style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
            >
              {copy.eduEyebrow}
            </p>
            <h2
              id="edu-heading"
              className={`mt-1.5 font-black text-[#fff9fd] ${
                isTamil ? 'text-2xl leading-[1.35] sm:text-3xl' : 'text-2xl sm:text-3xl'
              }`}
              style={{ fontFamily: displayFont }}
            >
              {copy.eduHeading}
            </h2>
            <ol className="mt-6 border border-[var(--rain-lead)]/14 bg-[#0b0910]/84 backdrop-blur-md">
              {copy.education.map((entry, i) => (
                <li
                  key={entry.id}
                  className={`grid gap-1.5 px-5 py-5 md:grid-cols-12 md:items-baseline ${
                    i > 0 ? 'border-t border-[var(--rain-lead)]/12' : ''
                  }`}
                >
                  <span
                    className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--rain-primary)] md:col-span-2"
                    style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
                  >
                    {entry.date}
                  </span>
                  <span
                    className={`font-bold text-[#fff9fd] md:col-span-6 ${
                      isTamil ? 'text-[0.98rem] leading-[1.55]' : 'text-lg'
                    }`}
                    style={{ fontFamily: displayFont }}
                  >
                    {entry.title}
                  </span>
                  <span className="text-sm text-[#b4a9c9] md:col-span-4 md:text-right">
                    {entry.organization}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="flex flex-col justify-between border border-[var(--rain-lead)]/14 bg-[#0b0910]/84 p-6 backdrop-blur-md lg:col-span-3">
            <div>
              <p
                className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[var(--rain-primary)]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                <TamilAwareScramble text={copy.colophonTitle} lang={lang} trigger="hover" />
              </p>
              <p
                className={`mt-3 text-[#b4a9c9] ${
                  isTamil ? 'text-[0.86rem] leading-[1.8]' : 'text-xs leading-relaxed'
                }`}
              >
                {copy.colophonBody}
              </p>
            </div>
            <div className="mt-6 space-y-2 border-t border-[var(--rain-lead)]/12 pt-4">
              <p
                className="text-[0.56rem] uppercase tracking-[0.12em] text-[#9d92b2]"
                style={{ fontFamily: isTamil ? bodyFont : 'var(--page-font-mono)' }}
              >
                {copy.rainCaption}
              </p>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full ring-1 ring-white/20" style={{ backgroundColor: palette.primary }} />
                  <span className="font-mono text-[0.6rem] uppercase text-[#f5f0fa]">{palette.primary}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full ring-1 ring-white/20" style={{ backgroundColor: palette.lead }} />
                  <span className="font-mono text-[0.6rem] uppercase text-[#f5f0fa]">{palette.lead}</span>
                </div>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
