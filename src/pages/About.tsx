import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { profile } from '@/data/profile';
import { experienceEntries } from '@/data/experience';
import { extendedSkills, geminiAntiGravityNodes } from '@/data/skills';
import { getProjectBySlug } from '@/data/projects';
import { ASSETS } from '@/data/assets';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';
import { SectionNav } from '@/components/SectionNav';
import { RouteMeta } from '@/components/RouteMeta';
import { SoundToggle } from '@/components/SoundToggle';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { Noise } from '@/components/react-bits/Noise';
import { ShinyText } from '@/components/react-bits/ShinyText';
import { SpotlightCard } from '@/components/react-bits/SpotlightCard';

export function AboutPage() {
  const { play } = useAudio();
  const [activeNodeId, setActiveNodeId] = useState(geminiAntiGravityNodes[0].id);
  const activeNode =
    geminiAntiGravityNodes.find((n) => n.id === activeNodeId) ?? geminiAntiGravityNodes[0];

  return (
    <div
      data-theme="about"
      className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--page-ink)]"
      style={{ fontFamily: 'var(--page-font-body)' }}
    >
      <Noise opacity={0.045} />
      <RouteMeta
        title="About — Jagetheswaren K."
        description="Background, verified education, technical stack, and Gemini Anti-Gravity engineering workflows of Jagetheswaren K."
      />
      <SectionNav tone="light" />
      <SoundToggle tone="light" />

      <main className="relative z-[2] mx-auto max-w-[1320px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        {/* Magazine Split Hero */}
        <header className="grid gap-10 border-b border-[var(--page-border)] pb-14 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p
              className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[var(--page-accent)]"
              style={{ fontFamily: 'var(--page-font-mono)' }}
            >
              <DecryptedText text="ISSUE 03 · PROFILE & CAPABILITIES" />
            </p>
            <h1
              className="mt-4 text-[clamp(2.5rem,5.4vw,4.5rem)] font-black leading-[1.01] tracking-[-0.03em] text-[var(--page-ink)]"
              style={{ fontFamily: 'var(--page-font-display)' }}
            >
              Building practical software with print-level care.
            </h1>
            <p className="mt-6 max-w-[60ch] text-base leading-[1.7] text-[var(--page-muted)] sm:text-lg">
              {profile.aboutBody}
            </p>
            <blockquote
              className="mt-8 border-l-2 border-[var(--page-accent)] pl-5 text-xl font-bold italic leading-snug text-[var(--page-ink)] sm:text-2xl"
              style={{ fontFamily: 'var(--page-font-display)' }}
            >
              &ldquo;Good software feels like a well-made physical object — clear edges, honest
              weight, nothing wasted.&rdquo;
            </blockquote>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/work"
                onClick={() => play('click')}
                className="inline-flex min-h-[44px] items-center border border-[var(--page-ink)] bg-[var(--page-ink)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--page-bg)] transition-transform active:translate-y-0.5"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                Explore Archive →
              </Link>
              <Link
                to="/contact"
                onClick={() => play('click')}
                className="inline-flex min-h-[44px] items-center border border-[var(--page-ink)] bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--page-ink)] transition-colors hover:bg-[var(--page-surface)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                Get in touch
              </Link>
            </div>
          </div>

          {/* Bespoke AI Editorial Portrait inside React Bits SpotlightCard */}
          <figure className="lg:col-span-5">
            <SpotlightCard
              theme="light"
              shape="circle"
              spotlightColor="#1f4fd8"
              intensity={0.22}
              spotlightSize={280}
              softness={0.72}
              borderGlow={0.75}
              proximity={80}
              smoothing={0.3}
              grain={0.05}
              flare
              style={{
                padding: '0.625rem',
                borderRadius: '0.25rem',
                ['--spotlight-card-surface' as string]: 'var(--page-surface-elevated)',
                ['--spotlight-card-border' as string]: 'var(--page-border)',
              }}
            >
              <picture>
                <source
                  type="image/webp"
                  srcSet={`${ASSETS.portraits.aboutStudioAi.w640} 640w, ${ASSETS.portraits.aboutStudioAi.w1280} 1280w`}
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
                <img
                  src={ASSETS.portraits.aboutStudioAi.w640}
                  alt="Editorial studio portrait of Jagetheswaren K. in a dark charcoal overshirt against warm linen"
                  width={960}
                  height={1280}
                  className="block aspect-[3/4] w-full object-cover object-top"
                />
              </picture>
              <figcaption
                className="mt-2.5 flex items-center justify-between text-[0.62rem] uppercase tracking-[0.12em] text-[var(--page-subtle)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                <span>{profile.name}</span>
                <span>Edition 03</span>
              </figcaption>
            </SpotlightCard>
          </figure>
        </header>

        {/* Dedicated Featured Capability: Gemini Anti-Gravity Interactive Matrix */}
        <section
          id="gemini-anti-gravity"
          aria-labelledby="ag-heading"
          className="mt-16 scroll-mt-24 border-b border-[var(--page-border)] pb-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[var(--page-accent)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                <ShinyText>CORE FEATURED SKILL</ShinyText>
              </p>
              <h2
                id="ag-heading"
                className="mt-2 text-[clamp(1.9rem,3.6vw,3rem)] font-black tracking-[-0.025em] text-[var(--page-ink)]"
                style={{ fontFamily: 'var(--page-font-display)' }}
              >
                Gemini Anti-Gravity Workflows
              </h2>
            </div>
            <p
              className="text-[0.66rem] uppercase tracking-[0.12em] text-[var(--page-subtle)]"
              style={{ fontFamily: 'var(--page-font-mono)' }}
            >
              Select a node to inspect process
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Selectable skill nodes */}
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {geminiAntiGravityNodes.map((node) => {
                const selected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      play('click');
                      setActiveNodeId(node.id);
                    }}
                    onMouseEnter={() => play('hoverTick')}
                    className={`cursor-pointer border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] ${
                      selected
                        ? 'border-[var(--page-accent)] bg-[var(--page-accent)] text-[#fbfaf7]'
                        : 'border-[var(--page-border)] bg-[var(--page-surface-elevated)] text-[var(--page-ink)] hover:border-[var(--page-ink)]/45'
                    }`}
                  >
                    <span
                      className={`text-[0.6rem] uppercase tracking-[0.16em] ${
                        selected ? 'text-[#fbfaf7]/80' : 'text-[var(--page-accent)]'
                      }`}
                      style={{ fontFamily: 'var(--page-font-mono)' }}
                    >
                      {node.code}
                    </span>
                    <p
                      className="mt-1 text-base font-bold leading-snug"
                      style={{ fontFamily: 'var(--page-font-display)' }}
                    >
                      {node.title}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active node detail + workflow steps + linked case studies */}
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={motionPresets.editorialSettle}
              className="flex flex-col justify-between border border-[var(--page-border)] bg-[var(--page-surface-elevated)] p-6 shadow-[var(--shadow-paper-low)] sm:p-8 lg:col-span-7"
            >
              <div>
                <p
                  className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[var(--page-accent)]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  {activeNode.code} · Active Specification
                </p>
                <h3
                  className="mt-2 text-2xl font-black text-[var(--page-ink)] sm:text-3xl"
                  style={{ fontFamily: 'var(--page-font-display)' }}
                >
                  {activeNode.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--page-muted)] sm:text-base">
                  {activeNode.summary}
                </p>

                <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeNode.workflowSteps.map((step, i) => (
                    <li
                      key={step}
                      className="border border-[var(--page-border)] bg-[var(--page-bg)] p-3.5"
                    >
                      <span
                        className="text-[0.58rem] font-bold text-[var(--page-accent)]"
                        style={{ fontFamily: 'var(--page-font-mono)' }}
                      >
                        STEP 0{i + 1}
                      </span>
                      <p className="mt-1 text-sm font-medium text-[var(--page-ink)]">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 border-t border-[var(--page-border)] pt-4">
                <p
                  className="text-[0.6rem] uppercase tracking-[0.14em] text-[var(--page-subtle)]"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  Linked Repositories
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeNode.linkedRepos.map((slug) => {
                    const proj = getProjectBySlug(slug);
                    return (
                      <Link
                        key={slug}
                        to={`/projects/${slug}`}
                        onClick={() => play('click')}
                        className="inline-flex min-h-[44px] items-center border border-[var(--page-ink)]/30 bg-[var(--page-bg)] px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-[var(--page-ink)] transition-colors hover:bg-[var(--page-ink)] hover:text-[var(--page-bg)] sm:min-h-[36px]"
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
        <section aria-labelledby="desk-heading" className="mt-16 border-b border-[var(--page-border)] pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <figure className="lg:col-span-8">
              <div className="overflow-hidden border border-[var(--page-border)] bg-[var(--page-surface)] p-2 shadow-[var(--shadow-paper-mid)]">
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
            <div className="lg:col-span-4">
              <p
                className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[var(--page-accent)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                THE WORKSPACE
              </p>
              <h2
                id="desk-heading"
                className="mt-2 text-2xl font-black text-[var(--page-ink)] sm:text-3xl"
                style={{ fontFamily: 'var(--page-font-display)' }}
              >
                Tools &amp; Technical Stack
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--page-muted)]">
                Languages, frameworks, and tools used across my public GitHub builds and 3D web
                experiments.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {extendedSkills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 border border-[var(--page-border)] bg-[var(--page-surface-elevated)] px-2.5 py-1.5 text-[0.64rem] font-medium uppercase tracking-[0.08em] text-[var(--page-ink)]"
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

        {/* Verified Education Record */}
        <section aria-labelledby="edu-heading" className="mt-16">
          <h2
            id="edu-heading"
            className="text-2xl font-black text-[var(--page-ink)] sm:text-3xl"
            style={{ fontFamily: 'var(--page-font-display)' }}
          >
            Education
          </h2>
          <ol className="mt-6 border-t border-[var(--page-border)]">
            {experienceEntries.map((entry) => (
              <li
                key={entry.id}
                className="grid gap-1 border-b border-[var(--page-border)] py-5 md:grid-cols-12 md:items-baseline"
              >
                <span
                  className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--page-accent)] md:col-span-2"
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                >
                  {entry.date}
                </span>
                <span
                  className="text-lg font-bold text-[var(--page-ink)] md:col-span-6"
                  style={{ fontFamily: 'var(--page-font-display)' }}
                >
                  {entry.title}
                </span>
                <span className="text-sm text-[var(--page-muted)] md:col-span-4 md:text-right">
                  {entry.organization}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
