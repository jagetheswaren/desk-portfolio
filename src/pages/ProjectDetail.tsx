import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { getNextProject, getProjectBySlug } from '@/data/projects';
import { geminiAntiGravityNodes } from '@/data/skills';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { createSeededRandom } from '@/utils/seededRandom';
import { LaptopFrame } from '@/components/LaptopFrame';
import { StickyNote } from '@/components/StickyNote';
import { Sticker } from '@/components/Sticker';
import { KeyCap } from '@/components/KeyCap';
import { PaperStrip } from '@/components/PaperStrip';
import { RouteMeta } from '@/components/RouteMeta';
import { SoundToggle } from '@/components/SoundToggle';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { getProjectStickers } from '@/data/stickers';
import { ProjectModel3D } from '@/three/ProjectModel3D';

/** Maps real GitHub languages/topics to local Simple Icons / Devicon SVGs. */
const TECH_ICON_MAP: Record<string, string> = {
  python: '/icons/python-color.svg',
  javascript: '/icons/javascript-color.svg',
  typescript: '/icons/typescript-color.svg',
  react: '/icons/react-color.svg',
  nodejs: '/icons/nodejs-color.svg',
  'node.js': '/icons/nodejs-color.svg',
  docker: '/icons/docker-color.svg',
  dockerfile: '/icons/docker-color.svg',
  postgresql: '/icons/postgresql-color.svg',
  git: '/icons/git-color.svg',
  threejs: '/icons/threejs-color.svg',
  fastapi: '/icons/fastapi-color.svg',
  pytorch: '/icons/pytorch-color.svg',
  tailwindcss: '/icons/tailwindcss.svg',
  vite: '/icons/vite.svg',
};

const LANG_COLORS = [
  '#1F4FD8',
  '#C86D2D',
  '#3F6E5C',
  '#D1493F',
  '#6B4C9A',
  '#1D6F8A',
  '#7A7A86',
];

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const project = getProjectBySlug(slug);
  const nextProject = getNextProject(slug);
  const projectStickers = useMemo(() => getProjectStickers(slug ?? 'project'), [slug]);

  const pageRef = useRef<HTMLElement | null>(null);
  const stampRef = useRef<HTMLDivElement | null>(null);
  const laptopWrapRef = useRef<HTMLDivElement | null>(null);
  const screenshotRef = useRef<HTMLImageElement | null>(null);
  const problemRef = useRef<HTMLDivElement | null>(null);
  const featuresRef = useRef<HTMLDivElement | null>(null);
  const featureLineRefs = useRef<Array<HTMLLIElement | null>>([]);
  const stickerRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [imgFailed, setImgFailed] = useState(false);

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  // Reset image fallback and scroll position when navigating between projects
  useEffect(() => {
    setImgFailed(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  const techStickers = useMemo(() => {
    if (!project) return [];
    const rand = createSeededRandom(slug?.length ? slug.length * 913 : 101);
    const seen = new Set<string>();
    const items: Array<{ label: string; icon?: string; tilt: number }> = [];

    const add = (label: string) => {
      const key = label.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push({
        label,
        icon: TECH_ICON_MAP[key],
        tilt: Number(((rand() - 0.5) * 9).toFixed(1)),
      });
    };

    project.languages.slice(0, 5).forEach((l) => add(l.name));
    project.topics.slice(0, 10).forEach((t) => add(t));
    return items.slice(0, 12);
  }, [project, slug]);

  useGSAP(
    () => {
      const root = pageRef.current;
      if (!root || !project) return;

      if (reducedMotion) return;

      // 1. Title ink stamp fall + 2-frame shake + stamp sound on mount
      if (stampRef.current) {
        const tlStamp = gsap.timeline();
        tlStamp.fromTo(
          stampRef.current,
          { scale: 1.25, opacity: 0, rotation: -4 },
          {
            scale: 1,
            opacity: 1,
            rotation: -1.5,
            duration: 0.34,
            ease: 'power3.in',
            onComplete: () => {
              playRef.current('stamp');
            },
          },
        );
        // Subtle 2-frame ink impact micro-shake
        tlStamp.to(stampRef.current, { x: -3, y: 2, duration: 0.032, ease: 'none' });
        tlStamp.to(stampRef.current, { x: 2, y: -1, duration: 0.032, ease: 'none' });
        tlStamp.to(stampRef.current, { x: 0, y: 0, duration: 0.05, ease: 'power2.out' });
      }

      // 2. Laptop cover screenshot scrolls slowly inside overflow-hidden mask tied to scrub
      if (screenshotRef.current && laptopWrapRef.current) {
        gsap.fromTo(
          screenshotRef.current,
          { yPercent: 0 },
          {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: laptopWrapRef.current,
              start: 'top 75%',
              end: 'bottom 15%',
              scrub: 1,
            },
          },
        );
      }

      // 3. Yellow sticky note peels in from the right edge (-2deg tilt)
      if (problemRef.current) {
        gsap.fromTo(
          problemRef.current,
          { x: 96, rotation: 5, opacity: 0 },
          {
            x: 0,
            rotation: -2,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: problemRef.current,
              start: 'top 84%',
              once: true,
              onEnter: () => playRef.current('peel'),
            },
          },
        );
      }

      // 4. Second sticky note + mask-wipe reveal per feature line
      if (featuresRef.current) {
        gsap.fromTo(
          featuresRef.current,
          { y: 40, rotation: -3, opacity: 0 },
          {
            y: 0,
            rotation: 1.5,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: featuresRef.current,
              start: 'top 85%',
              once: true,
            },
          },
        );

        featureLineRefs.current.forEach((line, idx) => {
          if (!line) return;
          gsap.fromTo(
            line,
            { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 },
            {
              clipPath: 'inset(0 0% 0 0)',
              opacity: 1,
              duration: 0.45,
              delay: idx * 0.07,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: featuresRef.current,
                start: 'top 78%',
                once: true,
              },
            },
          );
        });
      }

      // 5. Software stickers land one by one with plastic bounce
      if (stickerRefs.current.length > 0) {
        gsap.fromTo(
          stickerRefs.current.filter(Boolean),
          { scale: 0.55, y: -20, opacity: 0 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.06,
            ease: 'back.out(1.6)',
            scrollTrigger: {
              trigger: stickerRefs.current[0],
              start: 'top 88%',
              once: true,
            },
          },
        );
      }

      ScrollTrigger.refresh();
    },
    { scope: pageRef, dependencies: [slug, reducedMotion, Boolean(project)] },
  );

  if (!project) {
    return (
      <main className="cutting-mat-surface flex min-h-screen items-center justify-center px-6">
        <RouteMeta
          title="Project Not Found — Jagetheswaren K."
          description="The requested project folder could not be found."
          noIndex
        />
        <div className="paper-sheet max-w-md -rotate-1 p-10 text-center">
          <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-ink-subtle)]">
            Folder Missing
          </p>
          <h1 className="font-display mt-3 text-3xl font-black text-[var(--color-ink)]">
            Project not found
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link
              to="/work"
              className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-ink)] px-4 py-2 text-[length:var(--fs-xs)] font-semibold text-[var(--color-paper)]"
            >
              All Work
            </Link>
            <Link
              to="/"
              className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-paper-warm)] px-4 py-2 text-[length:var(--fs-xs)] text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
            >
              ← Back to desk
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const showScreenshot = Boolean(project.screenshotUrl) && !imgFailed;
  const linkedAgNodes = geminiAntiGravityNodes.filter((n) => n.linkedRepos.includes(project.slug));
  const featureItems =
    project.features.length > 0
      ? project.features
      : project.description
        ? [project.description]
        : ['Details available in the repository README on GitHub.'];

  return (
    <main
      ref={pageRef}
      data-theme="work"
      className="cutting-mat-surface relative min-h-screen overflow-x-clip px-5 py-10 text-[var(--color-ink)] sm:px-10 sm:py-14"
    >
      <RouteMeta
        title={`${project.name} — Case Study | Jagetheswaren K.`}
        description={project.description || project.problem || `Repository case study for ${project.name}.`}
      />
      <SoundToggle />
      <div className="mx-auto max-w-5xl">
        {/* Top desk return navigation */}
        <nav aria-label="Project navigation" className="flex flex-wrap items-center justify-between gap-4 md:pr-36">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              onClick={() => playRef.current('click')}
              className="font-mono-label inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-paper)] bg-[var(--color-ink)] px-3.5 py-2 text-[length:var(--fs-xs)] text-[var(--color-paper)] shadow-[var(--shadow-paper-low)] transition-transform active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2 md:min-h-0"
              style={{ color: '#f4f1ea' }}
            >
              ← Back to desk
            </Link>
            <Link
              to="/work"
              onClick={() => playRef.current('click')}
              className="font-mono-label inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-paper)]/70 bg-[var(--color-paper)] px-3.5 py-2 text-[length:var(--fs-xs)] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-paper-low)] transition-transform active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2 md:min-h-0"
            >
              All Work
            </Link>
          </div>
          <span className="font-mono-label text-[0.68rem] text-[var(--color-paper)]/85">
            ARCHIVE / {project.repoName}
          </span>
        </nav>

        {/* Beat 1: Title Ink Stamp on Paper Strip + Interactive Procedural 3D Project Model */}
        <header className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div ref={stampRef} className="lg:col-span-8" style={{ willChange: 'transform, opacity' }}>
            <PaperStrip className="border border-[var(--color-ink)]/18 px-6 py-5 shadow-[var(--shadow-paper-high)] sm:px-10 sm:py-7">
              <p className="font-mono-label text-[0.65rem] font-bold text-[var(--accent-projects)]">
                PROJECT DOSSIER · {project.pushedAt?.slice(0, 10) ?? 'PUBLIC'}
              </p>
              <h1 className="font-display mt-2 text-[clamp(2.2rem,5.2vw,4.1rem)] font-black leading-[0.98] text-[var(--color-ink)]">
                {project.name}
              </h1>
              {project.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-base">
                  {project.description}
                </p>
              )}

              {/* Honest Case Study Metadata Ledger (sourced strictly from GitHub API) */}
              <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-2 border-t border-[var(--color-ink)]/14 pt-4">
                <div>
                  <dt className="font-mono-label text-[0.55rem] text-[var(--color-ink-subtle)]">Tier</dt>
                  <dd className="font-mono-label mt-0.5 text-[0.68rem] font-bold text-[var(--color-ink)]">
                    {project.tier.toUpperCase()}
                  </dd>
                </div>
                {project.languages[0] && (
                  <div>
                    <dt className="font-mono-label text-[0.55rem] text-[var(--color-ink-subtle)]">Primary</dt>
                    <dd className="font-mono-label mt-0.5 text-[0.68rem] font-bold text-[var(--color-ink)]">
                      {project.languages[0].name} ({project.languages[0].percent}%)
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="font-mono-label text-[0.55rem] text-[var(--color-ink-subtle)]">Status</dt>
                  <dd className="font-mono-label mt-0.5 text-[0.68rem] font-bold text-[var(--color-ink)]">
                    Public Repository
                  </dd>
                </div>
                {project.pushedAt && (
                  <div>
                    <dt className="font-mono-label text-[0.55rem] text-[var(--color-ink-subtle)]">Updated</dt>
                    <dd className="font-mono-label mt-0.5 text-[0.68rem] font-bold text-[var(--color-ink)]">
                      {project.pushedAt.slice(0, 10)}
                    </dd>
                  </div>
                )}
                {typeof project.stars === 'number' && (
                  <div>
                    <dt className="font-mono-label text-[0.55rem] text-[var(--color-ink-subtle)]">Stars</dt>
                    <dd className="font-mono-label mt-0.5 text-[0.68rem] font-bold text-[var(--color-ink)]">
                      {project.stars}
                    </dd>
                  </div>
                )}
              </dl>
            </PaperStrip>
          </div>
          <div className="lg:col-span-4">
            <ProjectModel3D
              slug={project.slug}
              primaryLanguage={project.languages[0]?.name}
              tier={project.tier}
            />
          </div>
        </header>

        {/* Beat 2: Laptop Frame Cover with Scrubbed Vertical Screenshot Scroll (no horizontal crop) */}
        <section ref={laptopWrapRef} aria-label="Project preview" className="mt-14">
          <LaptopFrame className="mx-auto max-w-4xl rounded-md">
            <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-[var(--color-paper-warm)]">
              {showScreenshot ? (
                <img
                  ref={screenshotRef}
                  src={project.screenshotUrl}
                  alt={`${project.name} interface screenshot`}
                  onError={() => setImgFailed(true)}
                  className="block h-auto min-h-full w-full object-top"
                  style={{ willChange: 'transform' }}
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[var(--color-paper)] p-10 sm:p-14">
                  <span className="font-mono-label text-[length:var(--fs-xs)] text-[var(--accent-projects)]">
                    {project.repoName}
                  </span>
                  <p className="font-display text-[clamp(2rem,5vw,3.6rem)] font-black leading-[1.02] text-[var(--color-ink)]">
                    {project.name}
                  </p>
                  <p className="font-mono-label text-[0.65rem] text-[var(--color-ink-subtle)]">
                    No README screenshot · Source code &amp; docs on GitHub
                  </p>
                </div>
              )}
            </div>
          </LaptopFrame>
        </section>

        {/* Beats 3 & 4: Two contrasting Sticky Notes on the desk */}
        <section
          aria-label="Project problem and features"
          className="mt-16 grid gap-10 md:grid-cols-12 md:items-start"
        >
          {/* Beat 3: Yellow Sticky Note — What problem this solves */}
          <div ref={problemRef} className="md:col-span-5" style={{ willChange: 'transform, opacity' }}>
            <div
              aria-hidden="true"
              className="mx-auto -mb-3 h-6 w-20 rotate-2 bg-[var(--color-tape)] shadow-[0_2px_4px_rgba(11,11,15,0.16)]"
            />
            <StickyNote tone="yellow" className="p-7 shadow-[var(--shadow-paper-high)]">
              <p className="font-mono-label text-[0.65rem] font-bold text-[var(--color-ink)]/70">
                What problem this solves
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink)]/90 sm:text-[0.95rem]">
                {project.problem || project.description || 'Built and documented directly in the repository README.'}
              </p>
            </StickyNote>
          </div>

          {/* Beat 4: Mint Sticky Note — Real feature list with mask wipes */}
          <div ref={featuresRef} className="md:col-span-7" style={{ willChange: 'transform, opacity' }}>
            <div
              aria-hidden="true"
              className="mx-auto -mb-3 h-6 w-24 -rotate-1 bg-[var(--color-tape)] shadow-[0_2px_4px_rgba(11,11,15,0.16)]"
            />
            <StickyNote tone="mint" className="p-7 shadow-[var(--shadow-paper-high)]">
              <p className="font-mono-label text-[0.65rem] font-bold text-[var(--color-ink)]/70">
                Features from README
              </p>
              <ul className="mt-4 space-y-2.5">
                {featureItems.map((feat, idx) => (
                  <li
                    key={`${idx}-${feat.slice(0, 16)}`}
                    ref={(el) => {
                      featureLineRefs.current[idx] = el;
                    }}
                    className="flex items-start gap-2.5 text-sm leading-snug text-[var(--color-ink)]"
                    style={{ willChange: 'clip-path, opacity' }}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--color-ink)]"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </StickyNote>
          </div>
        </section>

        {/* Beat 5: Tech Stack Die-Cut Stickers + Exact GitHub Language Shares */}
        <section aria-label="Tech stack and language breakdown" className="mt-16">
          <div className="paper-sheet rounded-sm p-7 shadow-[var(--shadow-paper-high)] sm:p-9">
            <p className="font-mono-label text-[0.68rem] font-bold text-[var(--color-ink-subtle)]">
              Tech Stack &amp; Topics
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {techStickers.map((item, idx) => (
                <div
                  key={item.label}
                  ref={(el) => {
                    stickerRefs.current[idx] = el;
                  }}
                  style={{
                    transform: `rotate(${item.tilt}deg)`,
                    willChange: 'transform, opacity',
                  }}
                >
                  <Sticker className="rounded-sm px-3 py-1.5">
                    {item.icon && (
                      <img
                        src={item.icon}
                        alt=""
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] shrink-0"
                      />
                    )}
                    <span className="font-mono-label text-[0.64rem] font-semibold text-[var(--color-ink)]">
                      {item.label}
                    </span>
                  </Sticker>
                </div>
              ))}
            </div>

            {linkedAgNodes.length > 0 && (
              <div className="mt-6 border-t border-[var(--color-ink)]/14 pt-5">
                <p className="font-mono-label text-[0.62rem] font-bold text-[var(--color-ink-subtle)]">
                  Gemini Anti-Gravity Capabilities
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {linkedAgNodes.map((node) => (
                    <Link
                      key={node.id}
                      to="/about#gemini-anti-gravity"
                      onClick={() => playRef.current('click')}
                      className="font-mono-label inline-flex items-center gap-2 border border-[var(--color-ink)]/25 bg-[var(--color-paper-warm)] px-3 py-1.5 text-[0.64rem] font-semibold text-[var(--color-ink)] transition-colors hover:border-[#1f4fd8] hover:text-[#1f4fd8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f4fd8]"
                    >
                      <span className="font-bold text-[#1f4fd8]">{node.code}</span>
                      <span>{node.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {project.languages.length > 0 && (
              <div className="mt-8 border-t border-[var(--color-ink)]/14 pt-6">
                <p className="font-mono-label text-[0.65rem] font-bold text-[var(--color-ink-subtle)]">
                  Language Share (GitHub Languages API)
                </p>
                {/* Stacked bar */}
                <div className="mt-3 flex h-4 w-full overflow-hidden border border-[var(--color-ink)]/20 bg-[var(--color-paper-warm)]">
                  {project.languages.map((lang, idx) => (
                    <div
                      key={lang.name}
                      style={{
                        width: `${Math.max(lang.percent, 0.4)}%`,
                        backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                      }}
                      title={`${lang.name}: ${lang.percent}%`}
                    />
                  ))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {project.languages.map((lang, idx) => (
                    <li key={lang.name} className="flex items-center gap-2 text-xs">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5"
                        style={{ backgroundColor: LANG_COLORS[idx % LANG_COLORS.length] }}
                      />
                      <span className="font-medium text-[var(--color-ink)]">{lang.name}</span>
                      <span className="font-mono text-[0.7rem] text-[var(--color-ink-muted)]">
                        {lang.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Beat 6: Keycap Links (GitHub + Live when available) */}
        <section aria-label="Project links" className="mt-12 flex flex-wrap items-center gap-4">
          <KeyCap
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onPress={() => playRef.current('click')}
            className="gap-2 px-6 py-3 text-sm"
          >
            <img src="/icons/github.svg" alt="" width={16} height={16} className="h-4 w-4" />
            GitHub
          </KeyCap>
          {project.liveUrl && (
            <KeyCap
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onPress={() => playRef.current('click')}
              className="gap-2 bg-[var(--accent-projects)] px-6 py-3 text-sm text-[#fbfaf7]"
            >
              Live Demo ↗
            </KeyCap>
          )}
        </section>

        {/* Beat 7: Next Project Folder Tab at bottom edge */}
        {nextProject && nextProject.slug !== project.slug && (
          <footer className="mt-20 flex justify-end border-t border-[var(--color-paper)]/25 pt-10">
            <button
              type="button"
              onClick={() => {
                playRef.current('rustle');
                navigate(`/projects/${nextProject.slug}`);
              }}
              className="font-mono-label cursor-pointer rounded-t-md border border-[var(--color-ink)]/40 bg-[var(--color-manila)] px-6 py-3.5 text-xs font-bold text-[#0b0b0f] shadow-[var(--shadow-paper-mid)] transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2"
            >
              Next, {nextProject.name} →
            </button>
          </footer>
        )}
      </div>

      {/* Full-page free-dragging stickers unique to this /projects/:slug page */}
      <FreeStickerLayer
        scopeKey={`project-${project.slug}`}
        stickers={projectStickers}
        zClassName="z-[20]"
      />
    </main>
  );
}
