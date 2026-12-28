import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { featuredProjects, projects, type ProjectItem } from '@/data/projects';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { createSeededRandom } from '@/utils/seededRandom';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const PROJECTS_STICKERS = [
  {
    sticker: STICKER_CATALOG.workFolderLime,
    anchor: { xPct: 0.09, yPct: 0.50 },
    flyFrom: { x: -210, y: 0 },
    flyDelay: 0.1,
    width: 156,
    rotate: -8,
  },
  {
    sticker: STICKER_CATALOG.creativeFolder,
    anchor: { xPct: 0.90, yPct: 0.82 },
    flyFrom: { x: 210, y: 90 },
    flyDelay: 0.22,
    width: 152,
    rotate: 6,
  },
  {
    sticker: STICKER_CATALOG.shipIt,
    anchor: { xPct: 0.10, yPct: 0.84 },
    flyFrom: { x: -190, y: 100 },
    flyDelay: 0.32,
    width: 138,
    rotate: -5,
  },
  {
    sticker: STICKER_CATALOG.reactTs,
    anchor: { xPct: 0.90, yPct: 0.34 },
    flyFrom: { x: 140, y: -50 },
    flyDelay: 0.16,
    flyDuration: 0.68,
    width: 134,
    rotate: 6,
  },
];

const TAB_POSITIONS = ['left-[5%]', 'left-[30%]', 'left-[56%]'] as const;

interface FolderCardMeta {
  project: ProjectItem;
  tilt: number;
  tabClass: string;
  offsetX: number;
  offsetY: number;
}

/**
 * Scene 4 — Stack of manila project folders on the desk.
 * Scrolling lifts the top folder up and left to reveal the next folder underneath.
 * Hover lifts 12px, tilts subtly toward pointer, pops the tab up 8px, and plays paper rustle once.
 * Click opens the folder cover and navigates to /projects/:slug.
 */
export function ProjectsStackScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const folderRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const coverRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tabRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const titleHintRef = useRef<HTMLSpanElement | null>(null);

  const [openingSlug, setOpeningSlug] = useState<string | null>(null);
  const lastIndexRef = useRef(0);

  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const folderMetas = useMemo<FolderCardMeta[]>(() => {
    const rand = createSeededRandom(44026);
    return projects.map((project, idx) => ({
      project,
      tilt: Number(((rand() - 0.5) * 5.6).toFixed(2)), // -2.8deg .. +2.8deg
      tabClass: TAB_POSITIONS[idx % TAB_POSITIONS.length],
      offsetX: Number(((rand() - 0.5) * 26).toFixed(1)),
      offsetY: Number((idx * 2.4).toFixed(1)),
    }));
  }, []);

  const totalLabel = String(folderMetas.length).padStart(2, '0');

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reducedMotion || folderMetas.length <= 1) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const count = folderMetas.length;
        const liftoffCount = count - 1;

        folderMetas.forEach((meta, idx) => {
          const el = folderRefs.current[idx];
          if (!el) return;
          gsap.set(el, {
            x: meta.offsetX,
            y: Math.min(idx, 5) * 8,
            xPercent: 0,
            yPercent: 0,
            rotation: meta.tilt,
            scale: Math.max(0.92, 1 - Math.min(idx, 4) * 0.014),
            opacity: idx < 6 ? 1 : 0.92,
            zIndex: count - idx,
          });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${Math.min(460, Math.max(260, liftoffCount * 32))}%`,
            pin: true,
            scrub: 0.95,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const activeIdx = Math.min(
                count - 1,
                Math.round(self.progress * liftoffCount),
              );
              if (activeIdx !== lastIndexRef.current) {
                lastIndexRef.current = activeIdx;
                if (counterRef.current) {
                  counterRef.current.textContent = String(activeIdx + 1).padStart(2, '0');
                }
                if (titleHintRef.current) {
                  titleHintRef.current.textContent = folderMetas[activeIdx]?.project.name ?? '';
                }
              }
            },
          },
        });

        // Sequentially lift each folder up & away to the left, unveiling the next folder underneath
        for (let i = 0; i < liftoffCount; i++) {
          const el = folderRefs.current[i];
          if (!el) continue;
          const startAt = i / liftoffCount;
          const dur = 0.86 / liftoffCount;
          tl.to(
            el,
            {
              xPercent: -124,
              yPercent: -26,
              rotation: folderMetas[i].tilt - 14,
              scale: 1.05,
              boxShadow: '0 40px 80px rgba(8,14,34,0.42)',
              duration: dur,
              ease: 'power2.in',
            },
            startAt,
          );
          // Fade only once the kraft card is already nearly off-screen (real cardboard never turns translucent)
          tl.to(
            el,
            { opacity: 0, duration: dur * 0.22, ease: 'power1.in' },
            startAt + dur * 0.78,
          );
          const nextEl = folderRefs.current[i + 1];
          if (nextEl) {
            tl.to(
              nextEl,
              {
                y: 0,
                scale: 1,
                duration: dur * 0.8,
                ease: 'power2.out',
              },
              startAt,
            );
          }
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion, folderMetas.length] },
  );

  const handleFolderEnter = (idx: number) => {
    if (reducedMotion || openingSlug) return;
    playRef.current('rustle');
    const el = folderRefs.current[idx];
    const tab = tabRefs.current[idx];
    if (el) {
      gsap.to(el, { y: -12, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }
    if (tab) {
      gsap.to(tab, { y: -8, duration: 0.22, ease: 'back.out(1.6)', overwrite: 'auto' });
    }
  };

  const handleFolderMove = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || openingSlug) return;
    const el = folderRefs.current[idx];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateY: px * 7,
      rotateX: -py * 5,
      duration: 0.2,
      ease: 'power1.out',
      overwrite: 'auto',
    });
  };

  const handleFolderLeave = (idx: number) => {
    if (reducedMotion || openingSlug) return;
    const el = folderRefs.current[idx];
    const tab = tabRefs.current[idx];
    if (el) {
      gsap.to(el, {
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (tab) {
      gsap.to(tab, { y: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const handleOpenFolder = (idx: number, slug: string) => {
    if (openingSlug) return;
    setOpeningSlug(slug);
    playRef.current('click');

    if (reducedMotion) {
      navigate(`/projects/${slug}`);
      return;
    }

    const cover = coverRefs.current[idx];
    const el = folderRefs.current[idx];
    const tl = gsap.timeline({
      onComplete: () => navigate(`/projects/${slug}`),
    });

    if (cover) {
      tl.to(cover, { rotateX: -125, duration: 0.34, ease: 'power2.inOut' }, 0);
    }
    if (el) {
      tl.to(el, { scale: 1.09, y: -18, duration: 0.38, ease: 'power2.out' }, 0.04);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="scene-projects"
      aria-label="Projects folder stack"
      className="relative min-h-screen w-full overflow-hidden bg-[var(--color-mat-blue-deep)] md:h-screen"
      style={{
        backgroundImage: `
          radial-gradient(ellipse at 20% 15%, rgba(255,255,255,0.08), transparent 55%),
          radial-gradient(ellipse at center, transparent 58%, rgba(6,10,24,0.48) 100%),
          linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 60px 60px, 60px 60px',
      }}
    >
      {/* Top quiet header + Featured quick-jump strip for instant recruiter access */}
      <div className="relative z-[25] flex flex-col gap-3 px-6 pt-16 sm:px-12 md:flex-row md:items-end md:justify-between md:pt-20">
        <div className="max-w-[74%] md:max-w-none">
          <p
            className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-paper)]/85"
            style={{ color: 'rgba(244, 241, 234, 0.85)' }}
          >
            04 · Project Archive ({projects.length} Public Repos)
          </p>
          <h2 className="font-display mt-1 text-[clamp(1.75rem,3.4vw,2.75rem)] font-black text-[var(--color-paper)]">
            Selected Folders
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Featured projects">
          <span className="font-mono-label mr-1 text-[0.58rem] text-[var(--color-paper)]/72">
            Featured:
          </span>
          {featuredProjects.map((fp) => (
            <button
              key={fp.slug}
              type="button"
              onClick={() => {
                playRef.current('click');
                navigate(`/projects/${fp.slug}`);
              }}
              className="font-mono-label cursor-pointer border border-[var(--color-paper)]/35 bg-[var(--color-paper)]/12 px-2.5 py-1 text-[0.6rem] font-semibold text-[var(--color-paper)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
            >
              {fp.name}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop pinned folder stack + thin mono index counter */}
      <div className="relative hidden h-[calc(100vh-110px)] w-full items-center justify-center md:flex">
        {/* Side index counter (updated directly via DOM refs — zero React re-renders) */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute right-10 top-1/2 z-[30] flex -translate-y-1/2 flex-col items-end gap-2 text-right"
        >
          <div className="flex items-baseline gap-1 font-mono text-[var(--color-paper)]">
            <span ref={counterRef} className="text-3xl font-bold tracking-tight">
              01
            </span>
            <span className="text-sm text-[var(--color-paper)]/55">/ {totalLabel}</span>
          </div>
          <div className="h-24 w-[1px] bg-[var(--color-paper)]/30" />
          <span
            ref={titleHintRef}
            className="font-mono-label max-w-[160px] text-[0.62rem] text-[var(--color-paper)]/75"
          >
            {folderMetas[0]?.project.name ?? ''}
          </span>
        </div>

        {/* Stacked manila folders */}
        <div
          className="relative h-[430px] w-[min(640px,62vw)]"
          style={{ perspective: '1400px' }}
        >
          {folderMetas.map((meta, idx) => {
            const p = meta.project;
            const topLangs = p.languages.slice(0, 2);
            return (
              <button
                key={p.slug}
                type="button"
                ref={(el) => {
                  folderRefs.current[idx] = el;
                }}
                onPointerEnter={() => handleFolderEnter(idx)}
                onPointerMove={(e) => handleFolderMove(idx, e)}
                onPointerLeave={() => handleFolderLeave(idx)}
                onClick={() => handleOpenFolder(idx, p.slug)}
                style={{
                  willChange: 'transform, opacity',
                  transformStyle: 'preserve-3d',
                }}
                className="group absolute inset-0 cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-projects)]"
              >
                {/* Raised folder tab in JetBrains Mono */}
                <span
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  style={{
                    backgroundColor: idx === 0 ? '#9e4f16' : 'var(--color-manila-dark)',
                    color: idx === 0 ? '#fbfaf7' : 'var(--color-ink)',
                  }}
                  className={`font-mono-label absolute -top-9 inline-flex h-9 max-w-[58%] items-center truncate rounded-t-md border border-b-0 border-[#7e5e36]/60 px-4 text-[0.65rem] font-bold shadow-[var(--shadow-paper-low)] ${meta.tabClass}`}
                >
                  {p.name}
                </span>

                {/* Folder interior paper peek */}
                <div
                  className="paper-sheet absolute inset-[2.5%] flex flex-col justify-between p-8"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <p className="font-mono-label text-[0.65rem] text-[var(--accent-projects)]">
                    OPENING {p.repoName}…
                  </p>
                  <p className="font-display text-2xl font-black text-[var(--color-ink)]">
                    {p.name}
                  </p>
                </div>

                {/* Folder front kraft cover (100% opaque cardstock) */}
                <div
                  ref={(el) => {
                    coverRefs.current[idx] = el;
                  }}
                  style={{
                    transformOrigin: '50% 0%',
                    backgroundColor: '#b78d57',
                    backgroundImage: "url('/textures/paper-kraft-color.jpg')",
                    backgroundBlendMode: 'multiply',
                    backgroundSize: 'cover',
                    backfaceVisibility: 'hidden',
                    opacity: 1,
                  }}
                  className="relative isolate flex h-full w-full flex-col justify-between rounded-sm border border-[#8e6c40]/75 p-9 shadow-[0_22px_48px_rgba(6,10,24,0.38)]"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-[#0b0b0f]/18 pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-label text-[0.68rem] font-bold text-[#0b0b0f]/80">
                        FILE {String(idx + 1).padStart(2, '0')} / {totalLabel}
                      </span>
                      <span
                        className={`font-mono-label px-1.5 py-0.5 text-[0.55rem] font-bold ${
                          p.tier === 'featured'
                            ? 'bg-[#0b0b0f] text-[#f4f1ea]'
                            : p.tier === 'engineering'
                              ? 'border border-[#0b0b0f]/45 bg-[#f4f1ea]/70 text-[#0b0b0f]'
                              : 'border border-[#0b0b0f]/25 text-[#0b0b0f]/70'
                        }`}
                      >
                        {p.tier.toUpperCase()}
                      </span>
                    </div>
                    <span className="font-mono-label shrink-0 text-[0.6rem] text-[#0b0b0f]/68">
                      {p.pushedAt ? p.pushedAt.slice(0, 7) : p.hasReadme ? 'README' : 'SOURCE'}
                      {p.liveUrl ? ' · LIVE' : ''}
                    </span>
                  </div>

                  <div className="my-auto py-4">
                    <h3 className="font-display text-[clamp(1.75rem,3vw,2.65rem)] font-black leading-[1.06] text-[#0b0b0f]">
                      {p.name}
                    </h3>
                    <p className="mt-3 line-clamp-3 max-w-[48ch] text-sm leading-relaxed text-[#0b0b0f]/82">
                      {p.description || p.problem || 'Public repository on GitHub.'}
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4 border-t border-[#0b0b0f]/16 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {topLangs.length > 0 ? (
                        topLangs.map((lang) => (
                          <span
                            key={lang.name}
                            className="font-mono-label border border-[#0b0b0f]/25 bg-[#f4f1ea]/55 px-2 py-0.5 text-[0.6rem] font-semibold text-[#0b0b0f]"
                          >
                            {lang.name} · {lang.percent}%
                          </span>
                        ))
                      ) : (
                        <span className="font-mono-label border border-[#0b0b0f]/20 bg-[#f4f1ea]/40 px-2 py-0.5 text-[0.6rem] text-[#0b0b0f]/70">
                          GitHub Repo
                        </span>
                      )}
                    </div>
                    <span className="font-mono-label shrink-0 text-[0.68rem] font-bold text-[#0b0b0f] transition-transform duration-150 group-hover:translate-x-1">
                      OPEN FOLDER →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile (< 768px): tactile vertical stack of clickable manila folders */}
      <div className="flex flex-col gap-10 px-5 pb-20 pt-10 md:hidden">
        {folderMetas.map((meta, idx) => {
          const p = meta.project;
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => handleOpenFolder(idx, p.slug)}
              className="relative w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-projects)]"
            >
              <span
                style={{
                  backgroundColor: idx === 0 ? '#9e4f16' : 'var(--color-manila-dark)',
                  color: idx === 0 ? '#fbfaf7' : 'var(--color-ink)',
                }}
                className="font-mono-label absolute -top-7 left-3 inline-flex h-7 items-center rounded-t-sm border border-b-0 border-[#7e5e36]/60 px-3 text-[0.6rem] font-bold"
              >
                {String(idx + 1).padStart(2, '0')} · {p.repoName}
              </span>
              <div
                style={{
                  backgroundColor: 'var(--color-manila)',
                  backgroundImage: "url('/textures/paper-kraft-color.jpg')",
                  backgroundBlendMode: 'multiply',
                  backgroundSize: 'cover',
                }}
                className="rounded-sm border border-[#8e6c40]/60 p-5 shadow-[var(--shadow-paper-mid)]"
              >
                <h3 className="font-display text-xl font-black text-[#0b0b0f]">{p.name}</h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#0b0b0f]/82">
                  {p.description || p.problem || 'Public repository on GitHub.'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full-scene free-dragging stickers confined strictly to Home 04 */}
      <FreeStickerLayer stickers={PROJECTS_STICKERS} zClassName="z-[28]" />
    </section>
  );
}
