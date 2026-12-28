import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, type ProjectItem, type ProjectTier } from '@/data/projects';
import { geminiAntiGravityNodes } from '@/data/skills';
import { ASSETS } from '@/data/assets';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';
import { RouteMeta } from '@/components/RouteMeta';
import { SectionNav } from '@/components/SectionNav';
import { SoundToggle } from '@/components/SoundToggle';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { SpotlightCard } from '@/components/react-bits/SpotlightCard';
import { ProfileSpotlightCard } from '@/components/ProfileSpotlightCard';
import { profile } from '@/data/profile';
import { TiltedCard } from '@/components/react-bits/TiltedCard';
import { Noise } from '@/components/react-bits/Noise';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const WORK_STICKERS = [
  {
    sticker: STICKER_CATALOG.noLimits,
    anchor: { xPct: 0.57, yPct: 0.042 },
    flyFrom: { x: 0, y: -120 },
    flyDelay: 0.1,
    flyDuration: 0.72,
    width: 158,
    rotate: -5,
  },
  {
    sticker: STICKER_CATALOG.lightSpeed,
    anchor: { xPct: 0.59, yPct: 0.088 },
    flyFrom: { x: 140, y: -40 },
    flyDelay: 0.2,
    flyDuration: 0.72,
    width: 152,
    rotate: 3,
  },
  {
    sticker: STICKER_CATALOG.buildLearnShip,
    anchor: { xPct: 0.89, yPct: 0.965 },
    flyFrom: { x: 180, y: 80 },
    flyDelay: 0.34,
    width: 158,
    rotate: -3,
  },
  {
    sticker: STICKER_CATALOG.openSource,
    anchor: { xPct: 0.10, yPct: 0.965 },
    flyFrom: { x: -180, y: 80 },
    flyDelay: 0.42,
    width: 146,
    rotate: 4,
  },
];

type FilterTier = 'all' | ProjectTier;
type ViewMode = 'grid' | 'index';
type SortMode = 'tier' | 'updated' | 'name' | 'stars';

const TIERS: Array<{ id: FilterTier; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'featured', label: 'Featured' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'archive', label: 'Archive' },
];

const VALID_TIERS = new Set<string>(TIERS.map((t) => t.id));
const VALID_SORTS = new Set<string>(['tier', 'updated', 'name', 'stars']);

export function WorkPage() {
  const { play } = useAudio();
  const [searchParams, setSearchParams] = useSearchParams();
  const [hovered, setHovered] = useState<{ item: ProjectItem; x: number; y: number } | null>(null);

  const rawTier = searchParams.get('tier') ?? 'all';
  const tier: FilterTier = VALID_TIERS.has(rawTier) ? (rawTier as FilterTier) : 'all';
  const view: ViewMode = searchParams.get('view') === 'index' ? 'index' : 'grid';
  const rawSort = searchParams.get('sort') ?? 'tier';
  const sort: SortMode = VALID_SORTS.has(rawSort) ? (rawSort as SortMode) : 'tier';
  const tech = searchParams.get('tech') ?? 'all';
  const query = searchParams.get('q') ?? '';

  const updateParam = (key: string, value: string, defaultValue: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === defaultValue) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  const resetFilters = () => {
    play('click');
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        if (prev.get('view') === 'index') next.set('view', 'index');
        return next;
      },
      { replace: true },
    );
  };

  // Dynamic technology list derived strictly from real GitHub language breakdown
  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const l of p.languages) {
        counts.set(l.name, (counts.get(l.name) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, []);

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

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (tier !== 'all' && p.tier !== tier) return false;
      if (tech !== 'all' && !p.languages.some((l) => l.name.toLowerCase() === tech.toLowerCase())) {
        return false;
      }
      if (!needle) return true;
      const haystack = [
        p.name,
        p.repoName,
        p.description,
        p.problem,
        ...p.languages.map((l) => l.name),
        ...p.topics,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });

    const sorted = [...list];
    if (sort === 'updated') {
      sorted.sort((a, b) => (b.pushedAt ?? '').localeCompare(a.pushedAt ?? ''));
    } else if (sort === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'stars') {
      sorted.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || (a.order ?? 999) - (b.order ?? 999));
    } else {
      sorted.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }
    return sorted;
  }, [tier, tech, query, sort]);

  const hasActiveFilters = tier !== 'all' || tech !== 'all' || query.trim() !== '' || sort !== 'tier';

  return (
    <div
      data-theme="work"
      className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--page-ink)]"
      style={{ fontFamily: 'var(--page-font-body)' }}
    >
      <RouteMeta
        title="Work Archive — Jagetheswaren K."
        description={`Browse ${projects.length} public GitHub repositories by Jagetheswaren K. — search, filter by tier or technology, and inspect live demos.`}
      />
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

          {/* Compact React Bits SpotlightCard with small green-jacket portrait + NO LIMITS sticker */}
          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
            <ProfileSpotlightCard
              theme="dark"
              spotlightColor="#7c3aed"
              avatarSrc={ASSETS.portraits.workStreetAvatar}
              avatarAlt="Portrait of Jagetheswaren K. in a green bomber jacket"
              name={profile.name}
              role={profile.role}
              tags={['AI & DS', 'Full-Stack']}
              stats={[
                { value: String(projects.length), label: 'Repos' },
                { value: String(projects.filter((p) => p.tier === 'featured').length), label: 'Featured' },
                { value: String(projects.filter((p) => Boolean(p.liveUrl)).length), label: 'Live Demos' },
              ]}
              primaryLabel="Get in touch"
              primaryTo="/contact"
              secondaryLabel="View GitHub profile"
              secondaryHref={profile.contactHubUrl}
              secondaryIcon="github"
              shareValue={typeof window !== 'undefined' ? window.location.href : `${profile.contactHubUrl}`}
              shareLabel="Copy Work archive link"
            />
          </div>
        </header>

        {/* Functional Search, Tier, Technology, Sort & View Controls (URL-synced) */}
        <section
          aria-label="Filter and sort projects"
          className="relative z-[20] -mx-5 space-y-4 border-b border-[var(--page-border)] bg-[var(--page-bg)] px-5 py-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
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
                      updateParam('tier', t.id, 'all');
                    }}
                    onMouseEnter={() => play('hoverTick')}
                    style={{ fontFamily: 'var(--page-font-mono)' }}
                    className={`relative min-h-[44px] cursor-pointer px-3 py-1.5 text-[0.66rem] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] sm:min-h-[38px] ${
                      active
                        ? 'text-[#0e0e10]'
                        : 'border border-[var(--page-border)] text-[var(--page-muted)] hover:text-[var(--page-ink)]'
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
                    aria-pressed={active}
                    onClick={() => {
                      play('click');
                      updateParam('view', mode, 'grid');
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

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
            <div className="sm:col-span-2 lg:col-span-4">
              <label htmlFor="work-search" className="sr-only">
                Search projects
              </label>
              <input
                id="work-search"
                type="search"
                value={query}
                onChange={(e) => updateParam('q', e.target.value, '')}
                placeholder="Search by name, stack, topic, or summary…"
                className="min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-surface)] px-3.5 text-sm text-[var(--page-ink)] placeholder:text-[var(--page-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] sm:min-h-[40px]"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="work-tech" className="sr-only">
                Filter by technology
              </label>
              <select
                id="work-tech"
                value={tech}
                onChange={(e) => {
                  play('click');
                  updateParam('tech', e.target.value, 'all');
                }}
                style={{ fontFamily: 'var(--page-font-mono)' }}
                className="min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-surface)] px-3 text-[0.68rem] text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] sm:min-h-[40px]"
              >
                <option value="all">All technologies</option>
                {techOptions.map((opt) => (
                  <option key={opt.name} value={opt.name}>
                    {opt.name} ({opt.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="work-sort" className="sr-only">
                Sort projects
              </label>
              <select
                id="work-sort"
                value={sort}
                onChange={(e) => {
                  play('click');
                  updateParam('sort', e.target.value, 'tier');
                }}
                style={{ fontFamily: 'var(--page-font-mono)' }}
                className="min-h-[44px] w-full border border-[var(--page-border)] bg-[var(--page-surface)] px-3 text-[0.68rem] text-[var(--page-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)] sm:min-h-[40px]"
              >
                <option value="tier">Sort: Featured</option>
                <option value="updated">Sort: Updated</option>
                <option value="name">Sort: A–Z</option>
                <option value="stars">Sort: Stars</option>
              </select>
            </div>

            <div
              className="flex items-center justify-between gap-3 text-[0.64rem] text-[var(--page-subtle)] sm:col-span-2 lg:col-span-2 lg:justify-end"
              style={{ fontFamily: 'var(--page-font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              <span aria-live="polite">
                {filtered.length} / {projects.length} SHOWN
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer border border-[var(--page-border)] px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.1em] text-[var(--page-ink)] hover:border-[var(--page-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Content: Empty State OR Contact Sheet Grid OR Swiss Index Table */}
        {filtered.length === 0 ? (
          <section
            aria-live="polite"
            className="mt-14 border border-[var(--page-border)] bg-[var(--page-surface)] p-10 text-center"
          >
            <p
              className="text-[0.66rem] uppercase tracking-[0.16em] text-[var(--page-accent)]"
              style={{ fontFamily: 'var(--page-font-mono)' }}
            >
              No matching repositories
            </p>
            <h2
              className="mt-3 text-2xl font-bold text-[var(--page-ink)]"
              style={{ fontFamily: 'var(--page-font-display)' }}
            >
              Try clearing your search or technology filter.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--page-muted)]">
              No public repositories matched &ldquo;{query.trim() || tech}&rdquo; in the{' '}
              {tier === 'all' ? 'full' : tier} archive.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              style={{ fontFamily: 'var(--page-font-mono)' }}
              className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--page-ink)] bg-[var(--page-ink)] px-5 py-2 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#0e0e10]"
            >
              Reset all filters
            </button>
          </section>
        ) : (
          <AnimatePresence mode="wait">
            {view === 'grid' ? (
              <motion.section
                key={`grid-${tier}-${tech}-${sort}-${query}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {filtered.map((item, idx) => {
                  const agCodes = agBySlug.get(item.slug) ?? [];
                  const spanWide = !hasActiveFilters && idx === 0;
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
                        className="group block h-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--page-accent)]"
                      >
                        <SpotlightCard
                          theme="dark"
                          shape="circle"
                          spotlightColor="#ff6a3d"
                          intensity={0.14}
                          spotlightSize={280}
                          softness={0.72}
                          borderGlow={0.55}
                          proximity={80}
                          smoothing={0.3}
                          grain={0.04}
                          flare
                          className="flex h-full flex-col"
                          style={{
                            padding: 0,
                            borderRadius: 0,
                            boxShadow: 'none',
                            ['--spotlight-card-surface' as string]: 'var(--page-surface)',
                            ['--spotlight-card-border' as string]: 'var(--page-border)',
                          }}
                        >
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
                            {item.liveUrl && (
                              <span
                                className="absolute right-3 top-3 border border-[#0e0e10] bg-[var(--page-accent)] px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.12em] text-[#0e0e10]"
                                style={{ fontFamily: 'var(--page-font-mono)' }}
                              >
                                Live Demo
                              </span>
                            )}
                          </div>

                          {/* Metadata body */}
                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div
                                className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-[0.12em] text-[var(--page-subtle)]"
                                style={{
                                  fontFamily: 'var(--page-font-mono)',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                <span>
                                  {String(idx + 1).padStart(2, '0')} / {item.tier}
                                </span>
                                <span>
                                  {typeof item.stars === 'number' && item.stars > 0
                                    ? `★ ${item.stars} · `
                                    : ''}
                                  {item.pushedAt?.slice(0, 7) ?? 'PUBLIC'}
                                </span>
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
                                    style={{
                                      fontFamily: 'var(--page-font-mono)',
                                      fontVariantNumeric: 'tabular-nums',
                                    }}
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
                key={`index-${tier}-${tech}-${sort}-${query}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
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
                      className="flex items-center gap-2 text-lg font-bold tracking-[-0.02em] text-[var(--page-ink)] md:col-span-4"
                      style={{ fontFamily: 'var(--page-font-display)' }}
                    >
                      <span>{item.name}</span>
                      {item.liveUrl && (
                        <span
                          className="bg-[var(--page-accent)] px-1.5 py-0.5 text-[0.52rem] font-bold uppercase text-[#0e0e10]"
                          style={{ fontFamily: 'var(--page-font-mono)' }}
                        >
                          Live
                        </span>
                      )}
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
        )}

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

      {/* Full-page free-dragging stickers confined strictly to /work */}
      <FreeStickerLayer scopeKey="work" stickers={WORK_STICKERS} zClassName="z-[25]" visibilityClassName="hidden lg:block" />
    </div>
  );
}
