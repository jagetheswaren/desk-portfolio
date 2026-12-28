import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { experienceEntries } from '@/data/experience';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { createSeededRandom } from '@/utils/seededRandom';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const TIMELINE_STICKERS = [
  {
    sticker: STICKER_CATALOG.progressTicket,
    anchor: { xPct: 0.09, yPct: 0.83 },
    flyFrom: { x: -200, y: 90 },
    flyDelay: 0.12,
    width: 152,
    rotate: -9,
  },
  {
    sticker: STICKER_CATALOG.madeThoughts,
    anchor: { xPct: 0.92, yPct: 0.18 },
    flyFrom: { x: 190, y: -110 },
    flyDelay: 0.24,
    width: 118,
    rotate: 8,
  },
  {
    sticker: STICKER_CATALOG.dontJustExist,
    anchor: { xPct: 0.90, yPct: 0.82 },
    flyFrom: { x: 190, y: 80 },
    flyDelay: 0.34,
    width: 142,
    rotate: -5,
  },
];

/**
 * Scene 5 — Pinned paper timeline.
 * Heading & ruled rail stay pinned to the left while real verified entries
 * (from src/data/experience.ts) slide in from the right as torn-top paper slips,
 * one per ~60% viewport height.
 */
export function TimelineScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const slipRefs = useRef<Array<HTMLLIElement | null>>([]);
  const pinLineRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const tilts = useMemo(() => {
    const rand = createSeededRandom(55126);
    return experienceEntries.map(() => Number(((rand() - 0.5) * 4.2).toFixed(2)));
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reducedMotion || experienceEntries.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const count = experienceEntries.length;
        // Compact pinned cadence (50vh per slip) so projects stay the centerpiece
        const endPct = count * 50;

        slipRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, {
            x: 160,
            rotation: tilts[idx] + 4,
            opacity: 0,
            boxShadow: '0 24px 44px rgba(11,11,15,0.16)',
          });
        });
        if (pinLineRef.current) {
          gsap.set(pinLineRef.current, { scaleY: 0, transformOrigin: '50% 0%' });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${endPct}%`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (pinLineRef.current) {
          tl.to(pinLineRef.current, { scaleY: 1, duration: 1, ease: 'none' }, 0);
        }

        experienceEntries.forEach((_, idx) => {
          const el = slipRefs.current[idx];
          if (!el) return;
          const startAt = idx / count;
          const dur = 0.72 / count;
          tl.to(
            el,
            {
              x: 0,
              rotation: tilts[idx],
              opacity: 1,
              boxShadow: '0 10px 24px rgba(11,11,15,0.18)',
              duration: dur,
              ease: 'power2.out',
              onStart: () => playRef.current('rustle'),
            },
            startAt,
          );
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      id="scene-timeline"
      aria-label="Education and milestones timeline"
      className="relative min-h-screen w-full overflow-hidden bg-[var(--color-paper-warm)] px-6 py-20 sm:px-12 md:flex md:h-screen md:items-center md:py-16"
      style={{
        backgroundImage: `
          radial-gradient(ellipse at 15% 15%, rgba(255,255,255,0.52), transparent 55%),
          radial-gradient(ellipse at 85% 85%, rgba(11,11,15,0.06), transparent 55%)
        `,
      }}
    >
      <div className="mx-auto grid w-full max-w-6xl gap-12 md:grid-cols-12 md:items-center">
        {/* Left pinned paper ledger header + vertical ruled ink rail */}
        <div className="relative md:col-span-5">
          <div className="paper-sheet relative -rotate-1 border border-[var(--color-ink)]/15 p-7 shadow-[var(--shadow-paper-mid)] sm:p-9">
            {/* Subtle corner masking tape */}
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
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Academic record and milestones arranged on pinned paper slips.
            </p>

            {/* Vertical ink rail drawing down with scroll */}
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
                {experienceEntries.length} paper slips
              </span>
            </div>
          </div>
        </div>

        {/* Right column: paper slips with torn top edges sliding in one by one */}
        <div className="md:col-span-7">
          <ol className="space-y-7">
            {experienceEntries.map((entry, idx) => (
              <li
                key={entry.id}
                ref={(el) => {
                  slipRefs.current[idx] = el;
                }}
                style={{
                  transform: reducedMotion ? `rotate(${tilts[idx]}deg)` : undefined,
                  willChange: 'transform, opacity',
                }}
                className="relative"
              >
                {/* Real transparent torn-edge PNG applied as background to avoid stretched img aspect-ratio warning */}
                <div
                  aria-hidden="true"
                  className="h-5 w-full bg-bottom bg-no-repeat"
                  style={{
                    backgroundImage: "url('/textures/torn-edge-slip.png')",
                    backgroundSize: '100% 100%',
                  }}
                />
                <div className="-mt-[1px] border-x border-b border-[var(--color-ink)]/12 bg-[var(--color-paper)] px-6 pb-6 pt-3 shadow-[var(--shadow-paper-mid)] sm:px-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono-label text-[0.68rem] font-bold text-[var(--accent-timeline)]">
                      {entry.date}
                    </span>
                    <span className="font-mono-label text-[0.58rem] text-[var(--color-ink-subtle)]">
                      {entry.category}
                      {entry.location ? ` · ${entry.location}` : ''}
                    </span>
                  </div>
                  <p className="font-display mt-2 text-[clamp(1.1rem,2vw,1.45rem)] font-bold leading-snug text-[var(--color-ink)]">
                    {entry.title}
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    {entry.organization}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Full-scene free-dragging stickers confined strictly to Home 05 */}
      <FreeStickerLayer stickers={TIMELINE_STICKERS} zClassName="z-[20]" />
    </section>
  );
}
