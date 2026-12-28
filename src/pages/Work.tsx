import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, type ProjectItem, type ProjectTier } from '@/data/projects';
import { geminiAntiGravityNodes } from '@/data/skills';
import { ASSETS } from '@/data/assets';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';
import { SectionNav } from '@/components/SectionNav';
import { SoundToggle } from '@/components/SoundToggle';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { SpotlightCard } from '@/components/react-bits/SpotlightCard';
import { TiltedCard } from '@/components/react-bits/TiltedCard';
import { Noise } from '@/components/react-bits/Noise';

type FilterTier = 'all' | ProjectTier;
type ViewMode = 'grid' | 'index';

const TIERS: Array<{ id: FilterTier; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'featured', label: 'Featured' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'archive', label: 'Archive' },
];

export function WorkPage() {
  const { play } = useAudio();
  const [tier, setTier] = useState<FilterTier>('all');
  const [view, setView] = useState<ViewMode>('grid');
  const [hovered, setHovered] = useState<{ item: ProjectItem; x: number; y: number } | null>(null);

  // Lookup Anti-Gravity tags associated with each repo slug
  const agBySlug = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const node of geminiAntiGravityNodes) {
      for (const slug of node.linkedRepos) {
        const list = map.get(slug) ?? [];
        list.push(node.code);
        map.set(slug, list);
      }
    }
    return map;
  }, []);

  const filtered = useMemo(
    () => (tier === 'all' ? projects : projects.filter((p) => p.tier === tier)),
    [tier],
  );

  return (
    <div
      data-theme="work"
      className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--page-ink)]"
      style={{ fontFamily: 'var(--page-font-body)' }}
    >
      <Noise opacity={0.035} />
      <SectionNav tone="dark" />
      <SoundToggle tone="dark" />

      <main className="relative z-[2] mx-auto max-w-[1380px] px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pt-28">
        {/* Swiss Brutalist Asymmetric Masthead */}
        <header className="grid gap-10 border-b border-[var(--page-border)] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p
              className="min-h-[2.4em] text-[0.7rem] uppercase tracking-[0.18em] text-[var(--page-accent)] sm:min-h-0"
              style={{ fontFamily: 'var(--page-font-mono)' }}
            >
              <DecryptedText text="ARCHIVE / CONTACT SHEET · 2026" />
            </p>
            <h1
              className="mt-4 text-[clamp(2.8rem,7vw,5.8rem)] font-bold leading-[0.94] tracking-[-0.04em] text-[var(--page-ink)]"
              style={{ fontFamily: 'var(--page-font-display)' }}
            >
              Selected Work
            </h1>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--page-muted)]">
              Every project below is sourced live from public GitHub repositories — organized into
              Featured flagships, Engineering builds, and Archive experiments with zero invented
              metrics.
            </p>
            <div
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.7rem] text-[var(--page-subtle)]"
              style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              <span>{projects.length} PUBLIC REPOS</span>
              <span>·</span>
              <span>{projects.filter((p) => p.tier === 'featured').length} FEATURED</span>
              <span>·</span>
              <span>{projects.filter((p) => Boolean(p.liveUrl)).length} LIVE DEMOS</span>
            </div>
          </div>

          {/* Leica Monochrom editorial portrait */}
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <div className="w-full max-w-[260px] border border-[var(--page-border)] bg-[var(--page-surface)] p-2">
              <picture>
                <source
                  type="image/webp"
                  srcSet={`${ASSETS.portraits.workMono.w640} 640w, ${ASSETS.portraits.workMono.w1280} 1280w`}
                  sizes="260px"
                />
                <img
                  src={ASSETS.portraits.workMono.w640}
                  alt="Monochrome studio portrait of Jagetheswaren K."
                  width={640}
                  height={853}
                  className="block aspect-[4/5] w-full object-cover object-top"
                />
              </picture>
              <div
                className="mt-2 flex items-center justify-between text-[0.6rem] uppercase tracking-[0.12em] text-[var(--page-subtle)]"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                <span>JK — Index Plate</span>
                <span>Mono 01</span>
              </div>
            </div>
          </div>
        </header>

        {/* Hairline Filter & View-Mode Bar (non-sticky to avoid colliding with corner nav pills) */}
        <div className="relative z-[20] -mx-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--page-border)] bg-[var(--page-bg)] px-5 py-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <div role="tablist" aria-label="Filter projects by tier" className="flex flex-wrap gap-1.5">
            {TIERS.map((t) => {
              const active = tier === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    play('click');
                    setTier(t.id);
                  }}
                  onMouseEnter={() => play('hoverTick')}
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                  className={`relative min-h-[44px] cursor-pointer px-3 py-1.5 text-[0.66rem] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] sm:min-h-[38px] ${
                    active ? 'text-[#0e0e10]' : 'border border-[var(--page-border)] text-[var(--page-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="work-tier-pill"
                      transition={motionPresets.layoutSwitch}
                      className="absolute inset-0 bg-[var(--page-ink)]"
                    />
                  )}
                  <span className="relative z-[1] font-medium">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 border border-[var(--page-border)] p-0.5">
            {(['grid', 'index'] as const).map((mode) => {
              const active = view === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    play('click');
                    setView(mode);
                  }}
                  style={{ fontFamily: 'var(--page-font-mono)' }}
                  className={`min-h-[44px] cursor-pointer px-3 text-[0.62rem] uppercase tracking-[0.12em] transition-colors sm:min-h-[34px] ${
                    active
                      ? 'bg-[var(--page-accent)] font-semibold text-[#0e0e10]'
                      : 'text-[var(--page-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  {mode === 'grid' ? 'Contact Sheet' : 'Index Table'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content: Contact Sheet Grid OR Swiss Index Table */}
        <AnimatePresence mode="wait">
          {view === 'grid' ? (
            <motion.section
              key={`grid-${tier}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((item, idx) => {
                const agCodes = agBySlug.get(item.slug) ?? [];
                const spanWide = tier === 'all' && idx === 0;
                return (
                  <TiltedCard
                    key={item.slug}
                    maxTilt={3.5}
                    className={spanWide ? 'md:col-span-2' : ''}
                  >
                    <Link
                      to={`/projects/${item.slug}`}
                      onMouseEnter={() => play('hoverTick')}
                      onClick={() => play('click')}
                      className="group block h-full border border-[var(--page-border)] bg-[var(--page-surface)] transition-colors hover:border-[var(--page-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                    >
                      <SpotlightCard tint="rgba(237, 237, 234, 0.06)" className="flex h-full flex-col">
                        {/* Visual thumbnail or clean typographic cover */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--page-border)] bg-[#111114]">
                          {item.screenshotUrl ? (
                            <img
                              src={item.screenshotUrl}
                              alt={`${item.name} preview`}
                              loading="lazy"
                              className="block h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col justify-between p-6">
                              <span
                                className="text-[0.62rem] uppercase tracking-[0.14em] text-[var(--page-subtle)]"
                                style={{ fontFamily: 'var(--page-font-mono)' }}
                              >
                                {item.repoName}
                              </span>
                              <span
                                className="text-[clamp(1.6rem,3vw,2.6rem)] font-bold leading-none tracking-[-0.03em] text-[var(--page-ink)]/90"
                                style={{ fontFamily: 'var(--page-font-display)' }}
                              >
                                {item.name}
                              </span>
                              <span
                                className="text-[0.6rem] uppercase tracking-[0.14em] text-[var(--page-accent)]"
                                style={{ fontFamily: 'var(--page-font-mono)' }}
                              >
                                {item.languages[0]?.name ?? 'Repository'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Metadata body */}
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div
                              className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-[0.12em] text-[var(--page-subtle)]"
                              style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                            >
                              <span>
                                {String(idx + 1).padStart(2, '0')} / {item.tier}
                              </span>
                              <span>{item.pushedAt?.slice(0, 7) ?? 'PUBLIC'}</span>
                            </div>
                            <h2
                              className="mt-2.5 text-xl font-bold tracking-[-0.02em] text-[var(--page-ink)]"
                              style={{ fontFamily: 'var(--page-font-display)' }}
                            >
                              {item.name}
                            </h2>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--page-muted)]">
                              {item.description || item.problem || 'Public repository on GitHub.'}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--page-border)] pt-3">
                            <div className="flex flex-wrap gap-1.5">
                              {item.languages.slice(0, 2).map((l) => (
                                <span
                                  key={l.name}
                                  className="border border-[var(--page-border)] px-2 py-0.5 text-[0.58rem] uppercase text-[var(--page-muted)]"
                                  style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {l.name} {l.percent}%
                                </span>
                              ))}
                              {agCodes.map((code) => (
                                <span
                                  key={code}
                                  className="bg-[var(--page-accent)] px-1.5 py-0.5 text-[0.56rem] font-semibold text-[#0e0e10]"
                                  style={{ fontFamily: 'var(--page-font-mono)' }}
                                >
                                  {code}
                                </span>
                              ))}
                            </div>
                            <span
                              className="text-[0.64rem] text-[var(--page-ink)] transition-transform group-hover:translate-x-1"
                              style={{ fontFamily: 'var(--page-font-mono)' }}
                            >
                              OPEN →
                            </span>
                          </div>
                        </div>
                      </SpotlightCard>
                    </Link>
                  </TiltedCard>
                );
              })}
            </motion.section>
          ) : (
            <motion.section
              key={`index-${tier}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="mt-8 border-t border-[var(--page-border)]"
              onMouseLeave={() => setHovered(null)}
            >
              <div
                className="hidden grid-cols-12 gap-4 border-b border-[var(--page-border)] py-3 text-[0.6rem] uppercase tracking-[0.16em] text-[var(--page-subtle)] md:grid"
                style={{ fontFamily: 'var(--page-font-mono)' }}
              >
                <span className="col-span-1">No.</span>
                <span className="col-span-4">Project</span>
                <span className="col-span-2">Tier</span>
                <span className="col-span-3">Primary Stack</span>
                <span className="col-span-2 text-right">Updated</span>
              </div>
              {filtered.map((item, idx) => (
                <Link
                  key={item.slug}
                  to={`/projects/${item.slug}`}
                  onMouseEnter={(e) => {
                    play('hoverTick');
                    setHovered({ item, x: e.clientX, y: e.clientY });
                  }}
                  onMouseMove={(e) => setHovered({ item, x: e.clientX, y: e.clientY })}
                  onClick={() => play('click')}
                  className="grid grid-cols-1 gap-2 border-b border-[var(--page-border)] py-5 transition-colors hover:bg-[var(--page-surface)] md:grid-cols-12 md:items-center md:gap-4 md:px-2"
                >
                  <span
                    className="text-xs text-[var(--page-subtle)] md:col-span-1"
                    style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="text-lg font-bold tracking-[-0.02em] text-[var(--page-ink)] md:col-span-4"
                    style={{ fontFamily: 'var(--page-font-display)' }}
                  >
                    {item.name}
                  </span>
                  <span
                    className="text-[0.64rem] uppercase tracking-[0.12em] text-[var(--page-accent)] md:col-span-2"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    {item.tier}
                  </span>
                  <span
                    className="text-xs text-[var(--page-muted)] md:col-span-3"
                    style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {item.languages
                      .slice(0, 2)
                      .map((l) => `${l.name} ${l.percent}%`)
                      .join(' · ') || 'Source Repo'}
                  </span>
                  <span
                    className="text-xs text-[var(--page-subtle)] md:col-span-2 md:text-right"
                    style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {item.pushedAt?.slice(0, 10) ?? '—'}
                  </span>
                </Link>
              ))}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Cursor-following preview thumbnail in Index Table view (desktop only) */}
        <AnimatePresence>
          {view === 'index' && hovered && (
            <motion.div
              key={hovered.item.slug}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{
                opacity: 1,
                scale: 1,
                x: hovered.x + 22,
                y: hovered.y - 90,
              }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[260px] overflow-hidden border border-[var(--page-border)] bg-[var(--page-surface-elevated)] shadow-2xl lg:block"
            >
              {hovered.item.screenshotUrl ? (
                <img
                  src={hovered.item.screenshotUrl}
                  alt=""
                  className="block aspect-[16/10] w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[16/10] flex-col justify-between p-4">
                  <span
                    className="text-[0.58rem] uppercase text-[var(--page-subtle)]"
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                  >
                    {hovered.item.tier}
                  </span>
                  <span
                    className="text-xl font-bold text-[var(--page-ink)]"
                    style={{ fontFamily: 'var(--page-font-display)' }}
                  >
                    {hovered.item.name}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
