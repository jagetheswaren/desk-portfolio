import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { experienceEntries, type ExperienceEntry } from '@/data/experience';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { createSeededRandom } from '@/utils/seededRandom';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const TIMELINE_STICKERS = [
  {
    sticker: STICKER_CATALOG.progressTicket,
    anchor: { xPct: 0.085, yPct: 0.84 },
    flyFrom: { x: -150, y: 70 },
    flyDelay: 0.1,
    flyDuration: 0.68,
    width: 150,
    rotate: -9,
  },
  {
    sticker: STICKER_CATALOG.madeThoughts,
    anchor: { xPct: 0.935, yPct: 0.085 },
    flyFrom: { x: 100, y: -50 },
    flyDelay: 0.18,
    flyDuration: 0.68,
    width: 106,
    rotate: 8,
  },
  {
    sticker: STICKER_CATALOG.dontJustExist,
    anchor: { xPct: 0.90, yPct: 0.84 },
    flyFrom: { x: 140, y: 60 },
    flyDelay: 0.24,
    flyDuration: 0.68,
    width: 142,
    rotate: -5,
  },
];

type TimelineFilter = 'all' | 'education' | 'internship' | 'activities';

const FILTERS: Array<{ id: TimelineFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'education', label: 'Education' },
  { id: 'internship', label: 'Internships' },
  { id: 'activities', label: 'Activities' },
];

function matchesFilter(entry: ExperienceEntry, filter: TimelineFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'activities') return entry.category === 'hackathon' || entry.category === 'gamejam' || entry.category === 'activity';
  return entry.category === filter;
}

/**
 * Scene 5 — Editorial development timeline.
 * Features verified Education, Internships, and Hackathons/Activities with accessible
 * category filtering, active milestone selection, expandable notes, and repo links.
 */
export function TimelineScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const slipRefs = useRef<Array<HTMLLIElement | null>>([]);
  const pinLineRef = useRef<HTMLDivElement | null>(null);

  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [activeId, setActiveId] = useState<string>(experienceEntries[0]?.id ?? '');

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const visibleEntries = useMemo(
    () => experienceEntries.filter((entry) => matchesFilter(entry, filter)),
    [filter],
  );

  const tilts = useMemo(() => {
    const rand = createSeededRandom(55126);
    return experienceEntries.reduce<Record<string, number>>((acc, entry) => {
      acc[entry.id] = Number(((rand() - 0.5) * 2.4).toFixed(2));
      return acc;
    }, {});
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reducedMotion || !pinLineRef.current) return;

      gsap.fromTo(
        pinLineRef.current,
        { scaleY: 0, transformOrigin: '50% 0%' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            end: 'bottom 80%',
            scrub: 0.7,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      id="scene-timeline"
      aria-label="Education, internships, and milestones timeline"
      className="relative min-h-screen w-full overflow-hidden bg-[var(--color-paper-warm)] px-6 py-24 sm:px-12"
      style={{
        backgroundImage: `
          radial-gradient(ellipse at 15% 15%, rgba(255,255,255,0.52), transparent 55%),
          radial-gradient(ellipse at 85% 85%, rgba(11,11,15,0.06), transparent 55%)
        `,
      }}
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 md:grid-cols-12 md:items-start">
        {/* Left sticky paper ledger header + filters + ruled ink rail */}
        <div className="md:sticky md:top-24 md:col-span-5">
          <div className="paper-sheet relative -rotate-1 border border-[var(--color-ink)]/15 p-7 shadow-[var(--shadow-paper-mid)] sm:p-9">
            <div
              aria-hidden="true"
              className="absolute -top-3 left-8 h-5 w-16 -rotate-3 bg-[var(--color-tape)] shadow-[0_2px_4px_rgba(11,11,15,0.14)]"
            />
            <p className="font-mono-label text-[length:var(--fs-xs)] font-bold text-[var(--accent-timeline)]">
              05 · Timeline
            </p>
            <h2 className="font-display mt-2 text-[clamp(2rem,4vw,3.1rem)] font-black leading-[1.02] text-[var(--color-ink)]">
              Education &amp; Milestones
            </h2>
            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Verified academic record, internships, and activities from my resume. Select any slip to inspect details.
            </p>

            {/* Accessible category filter tabs */}
            <div role="tablist" aria-label="Filter timeline entries" className="mt-6 flex flex-wrap gap-1.5">
              {FILTERS.map((item) => {
                const selected = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      playRef.current('click');
                      setFilter(item.id);
                      const first = experienceEntries.find((e) => matchesFilter(e, item.id));
                      if (first) setActiveId(first.id);
                    }}
                    className={`font-mono-label min-h-[36px] cursor-pointer border px-2.5 py-1 text-[0.6rem] font-bold uppercase transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-timeline)] ${
                      selected
                        ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]'
                        : 'border-[var(--color-ink)]/25 bg-[var(--color-paper-warm)] text-[var(--color-ink)] hover:border-[var(--accent-timeline)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="mt-6 flex items-center gap-3 border-t border-[var(--color-ink)]/12 pt-4"
            >
              <div className="relative h-14 w-[2px] bg-[var(--color-ink)]/12">
                <div
                  ref={pinLineRef}
                  className="absolute inset-0 bg-[var(--accent-timeline)]"
                  style={{ willChange: 'transform' }}
                />
              </div>
              <span className="font-mono-label text-[0.64rem] text-[var(--color-ink-subtle)]">
                {visibleEntries.length} verified entries
              </span>
            </div>
          </div>
        </div>

        {/* Right column: expandable paper slips */}
        <div className="md:col-span-7">
          <ol className="space-y-6">
            {visibleEntries.map((entry, idx) => {
              const expanded = activeId === entry.id;
              const tilt = tilts[entry.id] ?? 0;
              return (
                <li
                  key={entry.id}
                  ref={(el) => {
                    slipRefs.current[idx] = el;
                  }}
                  style={{ transform: `rotate(${expanded ? 0 : tilt}deg)` }}
                  className="relative transition-transform duration-200"
                >
                  <div
                    aria-hidden="true"
                    className="h-4 w-full bg-bottom bg-no-repeat"
                    style={{
                      backgroundImage: "url('/textures/torn-edge-slip.png')",
                      backgroundSize: '100% 100%',
                    }}
                  />
                  <div
                    className={`-mt-[1px] border-x border-b bg-[var(--color-paper)] shadow-[var(--shadow-paper-mid)] transition-colors ${
                      expanded ? 'border-[var(--accent-timeline)]' : 'border-[var(--color-ink)]/12'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => {
                        playRef.current('rustle');
                        setActiveId((prev) => (prev === entry.id ? '' : entry.id));
                      }}
                      className="w-full cursor-pointer px-6 pb-5 pt-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-timeline)] sm:px-7"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono-label text-[0.66rem] font-bold text-[var(--accent-timeline)]">
                          {entry.date}
                        </span>
                        <span className="font-mono-label text-[0.58rem] uppercase text-[var(--color-ink-subtle)]">
                          {entry.category}
                          {entry.location ? ` · ${entry.location}` : ''}
                        </span>
                      </div>
                      <div className="mt-2 flex items-start justify-between gap-4">
                        <div>
                          <p className="font-display text-[clamp(1.08rem,1.9vw,1.38rem)] font-bold leading-snug text-[var(--color-ink)]">
                            {entry.title}
                          </p>
                          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                            {entry.organization}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className="font-mono-label mt-1 shrink-0 text-[0.72rem] font-bold text-[var(--accent-timeline)]"
                        >
                          {expanded ? '−' : '+'}
                        </span>
                      </div>
                    </button>

                    {expanded && (entry.note || (entry.linkedRepos && entry.linkedRepos.length > 0)) && (
                      <div className="border-t border-[var(--color-ink)]/12 bg-[var(--color-paper-warm)]/55 px-6 py-4 sm:px-7">
                        {entry.note && (
                          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                            {entry.note}
                          </p>
                        )}
                        {entry.linkedRepos && entry.linkedRepos.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {entry.linkedRepos.map((slug) => (
                              <Link
                                key={slug}
                                to={`/projects/${slug}`}
                                onClick={() => playRef.current('click')}
                                className="font-mono-label inline-flex min-h-[34px] items-center border border-[var(--color-ink)]/25 bg-[var(--color-paper)] px-2.5 py-1 text-[0.6rem] font-semibold uppercase text-[var(--color-ink)] hover:border-[var(--accent-timeline)] hover:text-[var(--accent-timeline)]"
                              >
                                {slug} →
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Full-scene free-dragging stickers confined strictly to Home 05 */}
      <FreeStickerLayer stickers={TIMELINE_STICKERS} zClassName="z-[20]" />
    </section>
  );
}
