import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { profile } from '@/data/profile';
import { experienceEntries } from '@/data/experience';
import { deskSkills } from '@/data/skills';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { generateQrDataUrl } from '@/utils/qr';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Sticker } from '@/components/Sticker';
import { StickyNote } from '@/components/StickyNote';
import { PaperStrip } from '@/components/PaperStrip';

// Lazy-load heavy 3D canvases only when approaching Scene 3 (~2 viewports away)
const LazyLanyardCard = lazy(() => import('@/three/LanyardCard'));
const LazyDeskProps3D = lazy(() => import('@/three/DeskProps3D'));

/**
 * Crisp white printed ruler ticks & centimeter numbers along all 4 edges
 * of the self-healing blue cutting mat.
 */
function CuttingMatRulers() {
  const ticksX = Array.from({ length: 61 }, (_, i) => i);
  const ticksY = Array.from({ length: 37 }, (_, i) => i);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Top ruler */}
      <svg className="absolute inset-x-0 top-0 h-8 w-full" preserveAspectRatio="none" viewBox="0 0 600 32">
        {ticksX.map((i) => {
          const major = i % 5 === 0;
          const x = i * 10;
          return (
            <g key={`t-${i}`}>
              <line
                x1={x}
                y1={0}
                x2={x}
                y2={major ? 14 : 7}
                stroke="rgba(255,255,255,0.72)"
                strokeWidth={major ? 1.1 : 0.7}
              />
              {major && i > 0 && i < 60 && (
                <text
                  x={x}
                  y={25}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.68)"
                  fontSize="7"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {i}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Bottom ruler */}
      <svg className="absolute inset-x-0 bottom-0 h-7 w-full" preserveAspectRatio="none" viewBox="0 0 600 28">
        {ticksX.map((i) => {
          const major = i % 5 === 0;
          const x = i * 10;
          return (
            <line
              key={`b-${i}`}
              x1={x}
              y1={28}
              x2={x}
              y2={major ? 14 : 21}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth={major ? 1.1 : 0.7}
            />
          );
        })}
      </svg>

      {/* Left ruler */}
      <svg className="absolute inset-y-0 left-0 h-full w-7" preserveAspectRatio="none" viewBox="0 0 28 360">
        {ticksY.map((i) => {
          const major = i % 5 === 0;
          const y = i * 10;
          return (
            <line
              key={`l-${i}`}
              x1={0}
              y1={y}
              x2={major ? 13 : 6}
              y2={y}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth={major ? 1.1 : 0.7}
            />
          );
        })}
      </svg>

      {/* Right ruler */}
      <svg className="absolute inset-y-0 right-0 h-full w-7" preserveAspectRatio="none" viewBox="0 0 28 360">
        {ticksY.map((i) => {
          const major = i % 5 === 0;
          const y = i * 10;
          return (
            <line
              key={`r-${i}`}
              x1={28}
              y1={y}
              x2={major ? 15 : 22}
              y2={y}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth={major ? 1.1 : 0.7}
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Scene 3 — The cutting-mat desk, manila folder that hinges open to slide out the About sheet,
 * die-cut software stickers, 3D desk props (headphones, mouse, phone, keyboard, pen),
 * and the physics lanyard ID card (drops at 40%, drag + click-to-flip + real QR + 4 social links).
 */
export function AboutDeskScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const matRef = useRef<HTMLDivElement | null>(null);
  const clipboardRef = useRef<HTMLDivElement | null>(null);
  const folderGroupRef = useRef<HTMLDivElement | null>(null);
  const folderFlapRef = useRef<HTMLDivElement | null>(null);
  const aboutSheetRef = useRef<HTMLDivElement | null>(null);
  const aboutLinesRef = useRef<Array<HTMLElement | null>>([]);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const stackLabelRef = useRef<HTMLDivElement | null>(null);
  const stickersRef = useRef<Array<HTMLDivElement | null>>([]);
  const dimOverlayRef = useRef<HTMLDivElement | null>(null);
  const lanyardWrapRef = useRef<HTMLDivElement | null>(null);

  const progressRef = useRef(0);
  const didDropRef = useRef(false);

  const [mount3D, setMount3D] = useState(false);
  const [lanyardDropped, setLanyardDropped] = useState(false);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!cardFlipped || qrDataUrl) return;
    void generateQrDataUrl(profile.contactHubUrl, {
      size: 360,
      darkColor: '#0B0B0F',
      lightColor: '#ECE5DB',
    }).then(setQrDataUrl);
  }, [cardFlipped, qrDataUrl]);

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const handleToggleFlip = useCallback(() => {
    setCardFlipped((prev) => !prev);
  }, []);

  // Lazy-mount 3D canvases only AFTER first scroll intent (or when Scene 3 scrolls near viewport),
  // keeping initial load TBT near 0ms and Three.js/Rapier WASM completely off the critical path.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMount3D(true);
      return;
    }

    let io: IntersectionObserver | null = null;
    const startObserving = () => {
      if (io) return;
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setMount3D(true);
            io?.disconnect();
          }
        },
        { rootMargin: '120% 0px 120% 0px' },
      );
      io.observe(el);
    };

    // If user lands already scrolled down (e.g. anchor/back-navigation), mount immediately
    if (window.scrollY > 120) {
      startObserving();
      return () => io?.disconnect();
    }

    const onFirstScroll = () => {
      if (window.scrollY > 80) {
        startObserving();
        window.removeEventListener('scroll', onFirstScroll);
      }
    };
    window.addEventListener('scroll', onFirstScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onFirstScroll);
      io?.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      if (reducedMotion) {
        setLanyardDropped(true);
        didDropRef.current = true;
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const clipboard = clipboardRef.current;
        const folderGroup = folderGroupRef.current;
        const folderFlap = folderFlapRef.current;
        const aboutSheet = aboutSheetRef.current;
        const sticky = stickyRef.current;
        const stackLabel = stackLabelRef.current;
        const dimOverlay = dimOverlayRef.current;
        const mat = matRef.current;
        const lanyardWrap = lanyardWrapRef.current;

        // Initial resting positions off-edge / closed before Scene 3 timeline starts
        if (mat) gsap.set(mat, { yPercent: 0 });
        if (clipboard) gsap.set(clipboard, { y: 90, x: -40, rotation: -8, opacity: 0 });
        if (folderGroup) gsap.set(folderGroup, { y: 120, rotation: 4, scale: 0.96, opacity: 0 });
        if (folderFlap) gsap.set(folderFlap, { rotateX: 0, transformOrigin: '50% 0%' });
        if (aboutSheet) gsap.set(aboutSheet, { yPercent: 24, opacity: 0 });
        aboutLinesRef.current.forEach((el) => {
          if (el) gsap.set(el, { y: 16, opacity: 0 });
        });
        if (sticky) gsap.set(sticky, { x: 110, y: 20, rotation: 6, opacity: 0 });
        if (stackLabel) gsap.set(stackLabel, { y: 36, rotation: -5, opacity: 0 });
        stickersRef.current.forEach((el, idx) => {
          if (el) {
            gsap.set(el, {
              scale: 0.6,
              opacity: 0,
              rotation: deskSkills[idx].tilt * 2.4,
            });
          }
        });
        if (dimOverlay) gsap.set(dimOverlay, { opacity: 0 });
        if (lanyardWrap) gsap.set(lanyardWrap, { opacity: 1 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=440%',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progressRef.current = self.progress;
              // Drop lanyard card physically ONCE when crossing 40%
              if (self.progress >= 0.4 && !didDropRef.current) {
                didDropRef.current = true;
                setLanyardDropped(true);
              }
            },
          },
        });

        // Slow mat parallax (moves 4% across entire scroll)
        if (mat) {
          tl.to(mat, { yPercent: -4, duration: 1, ease: 'none' }, 0);
        }

        // 0.00 -> 0.12: Objects arrive staggered from edges with overshoot easing
        if (clipboard) {
          tl.to(
            clipboard,
            { y: 0, x: 0, rotation: -3.5, opacity: 1, duration: 0.12, ease: 'power3.out' },
            0.01,
          );
        }
        if (folderGroup) {
          tl.to(
            folderGroup,
            { y: 0, rotation: 1.5, scale: 1, opacity: 1, duration: 0.12, ease: 'power3.out' },
            0.03,
          );
        }
        if (sticky) {
          tl.to(
            sticky,
            { x: 0, y: 0, rotation: -3, opacity: 1, duration: 0.1, ease: 'power3.out' },
            0.08,
          );
        }

        // 0.10 -> 0.25: Tape label lands, software stickers peel in one by one
        if (stackLabel) {
          tl.to(
            stackLabel,
            { y: 0, rotation: -2, opacity: 1, duration: 0.08, ease: 'power2.out' },
            0.12,
          );
        }
        stickersRef.current.forEach((el, idx) => {
          if (!el) return;
          tl.to(
            el,
            {
              scale: 1,
              opacity: 1,
              rotation: deskSkills[idx].tilt,
              duration: 0.06,
              ease: 'back.out(1.6)',
            },
            0.13 + idx * 0.02,
          );
        });

        // 0.25 -> 0.45: Manila folder cover hinges open (rotateX around top edge), About sheet slides out line by line
        if (folderFlap) {
          tl.to(
            folderFlap,
            {
              rotateX: -148,
              duration: 0.16,
              ease: 'power2.inOut',
            },
            0.25,
          );
        }
        if (aboutSheet) {
          tl.to(
            aboutSheet,
            {
              yPercent: -6,
              opacity: 1,
              duration: 0.14,
              ease: 'power2.out',
            },
            0.3,
          );
        }
        aboutLinesRef.current.forEach((el, idx) => {
          if (!el) return;
          tl.to(
            el,
            {
              y: 0,
              opacity: 1,
              duration: 0.06,
              ease: 'power2.out',
            },
            0.34 + idx * 0.025,
          );
        });

        // 0.80 -> 1.00: Desk dims softly, folder closes halfway, lanyard fades cleanly for Projects handover
        if (folderFlap) {
          tl.to(folderFlap, { rotateX: -52, duration: 0.18, ease: 'power2.inOut' }, 0.82);
        }
        if (aboutSheet) {
          tl.to(aboutSheet, { yPercent: 14, opacity: 0.65, duration: 0.16, ease: 'power2.in' }, 0.82);
        }
        if (dimOverlay) {
          tl.to(dimOverlay, { opacity: 0.34, duration: 0.18, ease: 'none' }, 0.82);
        }
        if (lanyardWrap) {
          tl.to(lanyardWrap, { opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.86);
        }
      });

      // Mobile (< 768px): vertical stack, reveal ID card immediately when visible
      mm.add('(max-width: 767px)', () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 65%',
          once: true,
          onEnter: () => {
            didDropRef.current = true;
            setLanyardDropped(true);
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      id="scene-about-desk"
      aria-label="About desk and hanging ID card"
      className="cutting-mat-surface relative min-h-screen w-full overflow-hidden md:h-screen"
    >
      {/* Layer 1: Self-healing blue cutting mat with crisp grid + ruler ticks (4% parallax) */}
      <div
        ref={matRef}
        className="cutting-mat-surface pointer-events-none absolute inset-x-0 top-[-4%] h-[108%] w-full"
        style={{ willChange: 'transform' }}
      >
        <CuttingMatRulers />
      </div>

      {/* Lazy-loaded 3D desk props canvas (headphones, mouse, smartphone, keyboard, pen) */}
      {mount3D && !reducedMotion && (
        <div className="hidden md:block">
          <ErrorBoundary fallback={null} label="DeskProps3D">
            <Suspense fallback={null}>
              <LazyDeskProps3D progressRef={progressRef} />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      {/* Layer 2: Desktop tactile desk composition (percent-based coordinates) */}
      <div className="relative z-[var(--z-objects)] hidden h-full w-full md:block">
        {/* Backing clipboard tilted slightly behind manila folder */}
        <div
          ref={clipboardRef}
          aria-hidden="true"
          className="absolute left-[25.5%] top-[12%] h-[70%] w-[41%] rounded-sm border border-[#6e4c2a]/50 shadow-[var(--shadow-paper-high)]"
          style={{
            backgroundColor: '#a87d4f',
            backgroundImage: "url('/textures/paper-kraft-color.jpg')",
            backgroundBlendMode: 'multiply',
            backgroundSize: 'cover',
            willChange: 'transform, opacity',
          }}
        >
          {/* Metallic clipboard top clip */}
          <div className="absolute -top-3 left-1/2 h-8 w-28 -translate-x-1/2 rounded-sm border border-[#2c303a] bg-gradient-to-b from-[#d2d7df] to-[#8a919e] shadow-[0_6px_12px_rgba(11,11,15,0.35)]" />
        </div>

        {/* Manila Kraft File Folder + hinged 3D cover flap + sliding About sheet */}
        <div
          ref={folderGroupRef}
          className="absolute left-[27.5%] top-[14%] h-[63.5%] w-[38.5%]"
          style={{ perspective: '1200px', willChange: 'transform, opacity' }}
        >
          {/* Folder back tab lifted clear above the open dossier sheet */}
          <div
            className="absolute -top-9 left-[6%] z-[5] flex h-9 items-center rounded-t-md border border-b-0 border-[#8f6c40]/50 px-5 shadow-[var(--shadow-paper-low)]"
            style={{
              backgroundColor: 'var(--accent-about)',
              color: '#f4f1ea',
            }}
          >
            <span className="font-mono-label text-[length:var(--fs-xs)] font-bold">ABOUT · JK</span>
          </div>

          {/* Folder back pocket */}
          <div
            className="relative h-full w-full rounded-sm border border-[#8f6c40]/45 shadow-[var(--shadow-paper-high)]"
            style={{
              backgroundColor: 'var(--color-manila-dark)',
              backgroundImage: "url('/textures/paper-kraft-color.jpg')",
              backgroundBlendMode: 'multiply',
              backgroundSize: 'cover',
            }}
          >
            {/* White About Sheet sliding out of the opened folder */}
            <article
              ref={aboutSheetRef}
              className="paper-sheet absolute inset-[3.5%] z-[2] flex flex-col justify-between overflow-hidden p-[4.5%] shadow-[var(--shadow-paper-mid)]"
              style={{
                backgroundImage: `
                  radial-gradient(ellipse at 20% 15%, rgba(255,255,255,0.65), transparent 55%),
                  url('/textures/paper-crumpled-color.jpg')
                `,
                backgroundBlendMode: 'normal, multiply',
                backgroundSize: '100% 100%, cover',
                willChange: 'transform, opacity',
              }}
            >
              <div>
                <p
                  ref={(el) => {
                    aboutLinesRef.current[0] = el;
                  }}
                  className="font-mono-label text-[0.62rem] text-[var(--accent-about)]"
                >
                  DOSSIER 01 · ABOUT
                </p>
                <h2
                  ref={(el) => {
                    aboutLinesRef.current[1] = el;
                  }}
                  className="font-display mt-1.5 text-[clamp(1.2rem,1.9vw,1.72rem)] font-black leading-[1.08] text-[var(--color-ink)]"
                >
                  {profile.aboutHeading}
                </h2>
                <p
                  ref={(el) => {
                    aboutLinesRef.current[2] = el;
                  }}
                  className="mt-2.5 text-[clamp(0.78rem,0.96vw,0.88rem)] leading-relaxed text-[var(--color-ink-muted)]"
                >
                  {profile.aboutBody}
                </p>
                <p className="font-mono-label mt-2.5 text-[0.58rem] font-semibold tracking-[0.08em] text-[var(--accent-about)]">
                  AI Engineering · Full-Stack Systems · 3D Web · Developer Tooling
                </p>
              </div>

              <div
                ref={(el) => {
                  aboutLinesRef.current[3] = el;
                }}
                className="mt-3 border-t border-[var(--color-ink)]/14 pt-2.5"
              >
                <p className="font-mono-label text-[0.58rem] font-semibold text-[var(--color-ink-subtle)]">
                  Education
                </p>
                <ul className="mt-1.5 space-y-1">
                  {experienceEntries.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-3 text-[0.74rem] leading-snug">
                      <span className="font-medium text-[var(--color-ink)]">{item.organization}</span>
                      <span className="font-mono-label shrink-0 text-[0.56rem] text-[var(--color-ink-subtle)]">
                        {item.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Hinged manila folder front cover (rotates open along its top edge) */}
            <div
              ref={folderFlapRef}
              aria-hidden="true"
              className="absolute inset-0 z-[4] flex flex-col justify-between rounded-sm border border-[#9d7a4c]/60 p-[7%] shadow-[var(--shadow-paper-mid)]"
              style={{
                backgroundColor: 'var(--color-manila)',
                backgroundImage: "url('/textures/paper-kraft-color.jpg')",
                backgroundBlendMode: 'multiply',
                backgroundSize: 'cover',
                backfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }}
            >
              <div className="flex items-center justify-between border-b border-[#0b0b0f]/15 pb-2">
                <span className="font-mono-label text-[0.65rem] font-bold text-[#0b0b0f]/75">
                  FILE · JK-2026
                </span>
                <span className="font-mono-label text-[0.58rem] text-[#0b0b0f]/55">
                  CONFIDENTIAL
                </span>
              </div>
              <p className="font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-black tracking-tight text-[#0b0b0f]/80">
                About Me
              </p>
              <p className="font-mono-label text-[0.62rem] text-[#0b0b0f]/60">
                Scroll to open folder ↕
              </p>
            </div>
          </div>
        </div>

        {/* Yellow sticky note with translucent tape strip — clear of pen & smartphone */}
        <div
          ref={stickyRef}
          className="absolute right-[4.5%] top-[12.5%] w-[15%] min-w-[160px] max-w-[210px]"
          style={{ willChange: 'transform, opacity' }}
        >
          {/* Torn translucent masking tape strip */}
          <div
            aria-hidden="true"
            className="mx-auto -mb-2.5 h-5 w-14 rotate-2 bg-[var(--color-tape)] shadow-[0_2px_4px_rgba(11,11,15,0.14)]"
          />
          <StickyNote tone="yellow" className="p-4">
            <p className="font-mono-label text-[0.6rem] font-bold text-[var(--color-ink)]/70">
              NOTE
            </p>
            <p className="font-display mt-1.5 text-[0.95rem] font-bold leading-snug text-[var(--color-ink)]">
              Click the ID badge to flip &amp; scan QR.
            </p>
            <p className="font-mono-label mt-2 text-[0.58rem] text-[var(--color-ink)]/75">
              Drag it — real rope physics.
            </p>
          </StickyNote>
        </div>

        {/* Torn white tape label + 6 full-color die-cut Devicon software stickers on one crisp row clear of keyboard */}
        <div className="absolute bottom-[7%] left-[25%] z-[22] max-w-[49%]">
          <div ref={stackLabelRef} className="mb-3.5" style={{ willChange: 'transform, opacity' }}>
            <PaperStrip className="font-mono-label px-3 py-1 text-[0.68rem] font-bold text-[var(--color-ink)]">
              THE STACK
            </PaperStrip>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 xl:gap-2">
            {deskSkills.map((s, idx) => (
              <div
                key={s.id}
                ref={(el) => {
                  stickersRef.current[idx] = el;
                }}
                style={{ willChange: 'transform, opacity' }}
              >
                <Sticker className="rounded-sm px-2 py-1">
                  <img
                    src={s.icon}
                    alt={s.label}
                    width={17}
                    height={17}
                    className="h-[17px] w-[17px] shrink-0"
                  />
                  <span className="font-mono-label text-[0.58rem] font-semibold text-[var(--color-ink)]">
                    {s.label}
                  </span>
                </Sticker>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Layer 3: Fixed transparent R3F canvas hosting the physics Lanyard ID Card (falls back to accessible HTML PVC card if WebGL fails) */}
      <div
        ref={lanyardWrapRef}
        className="pointer-events-none absolute inset-0 z-[var(--z-lanyard)] hidden md:block"
      >
        {mount3D && !webglFailed ? (
          <ErrorBoundary
            label="LanyardCard3D"
            fallback={
              <div className="pointer-events-auto absolute left-[5.5%] top-[18%] flex flex-col items-center gap-3">
                <div className="relative aspect-[54/86] w-[206px] overflow-hidden rounded-[12px] border border-[#2a2e38] bg-[#111217] text-[#f4f1ea] shadow-[0_20px_42px_rgba(6,10,24,0.5)]">
                  <div aria-hidden="true" className="absolute left-1/2 top-[3.6%] h-[12px] w-[48px] -translate-x-1/2 rounded-full border border-white/25 bg-[#1f4fd8]" />
                  {!cardFlipped ? (
                    <div className="relative flex h-full flex-col justify-between p-4 pt-8">
                      <img src="/images/id-portrait-clean.webp" alt="Jagetheswaren K. portrait" width={720} height={900} className="mx-auto block aspect-[4/5] w-[78%] rounded-md border-2 border-[#f4f1ea]/90 object-cover object-top grayscale contrast-105" />
                      <div className="text-center">
                        <p className="font-display text-base font-black text-[#f4f1ea]">{profile.name}</p>
                        <p className="font-mono-label mt-1 text-[0.58rem] text-[#f4f1ea]/82">{profile.role}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-between p-4 pt-9">
                      <div className="w-[74%] rounded-md bg-[#f4f1ea] p-2">
                        {qrDataUrl && <img src={qrDataUrl} alt="QR code linking to GitHub contact hub" className="block aspect-square w-full" />}
                      </div>
                      <a href={profile.contactHubUrl} target="_blank" rel="noopener noreferrer" className="font-mono-label text-[0.6rem] font-semibold text-[#f4f1ea] underline">
                        Open GitHub Hub ↗
                      </a>
                    </div>
                  )}
                </div>
              </div>
            }
          >
            <Suspense fallback={null}>
              <LazyLanyardCard
                dropped={lanyardDropped}
                flipped={cardFlipped}
                onToggleFlip={handleToggleFlip}
                onPlaySound={(s, intensity) => playRef.current(s, intensity)}
                onContextLost={() => setWebglFailed(true)}
              />
            </Suspense>
          </ErrorBoundary>
        ) : webglFailed ? (
          <div className="pointer-events-auto absolute left-[5.5%] top-[18%] flex flex-col items-center gap-3">
            <div className="relative aspect-[54/86] w-[206px] overflow-hidden rounded-[12px] border border-[#2a2e38] bg-[#111217] text-[#f4f1ea] shadow-[0_20px_42px_rgba(6,10,24,0.5)]">
              <div aria-hidden="true" className="absolute left-1/2 top-[3.6%] h-[12px] w-[48px] -translate-x-1/2 rounded-full border border-white/25 bg-[#1f4fd8]" />
              {!cardFlipped ? (
                <div className="relative flex h-full flex-col justify-between p-4 pt-8">
                  <img src="/images/id-portrait-clean.webp" alt="Jagetheswaren K. portrait" width={720} height={900} className="mx-auto block aspect-[4/5] w-[78%] rounded-md border-2 border-[#f4f1ea]/90 object-cover object-top grayscale contrast-105" />
                  <div className="text-center">
                    <p className="font-display text-base font-black text-[#f4f1ea]">{profile.name}</p>
                    <p className="font-mono-label mt-1 text-[0.58rem] text-[#f4f1ea]/82">{profile.role}</p>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-between p-4 pt-9">
                  <div className="w-[74%] rounded-md bg-[#f4f1ea] p-2">
                    {qrDataUrl && <img src={qrDataUrl} alt="QR code linking to GitHub contact hub" className="block aspect-square w-full" />}
                  </div>
                  <a href={profile.contactHubUrl} target="_blank" rel="noopener noreferrer" className="font-mono-label text-[0.6rem] font-semibold text-[#f4f1ea] underline">
                    Open GitHub Hub ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* Accessible keyboard control moved ABOVE lanyard canvas stacking context (z-55) */}
      <div
        className={`absolute bottom-[5.5%] left-[6%] z-[55] hidden items-center gap-2 transition-opacity duration-300 md:flex ${
          lanyardDropped ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            handleToggleFlip();
            playRef.current('click');
          }}
          className="font-mono-label cursor-pointer border border-[var(--color-paper)]/80 bg-[var(--color-ink)]/92 px-3 py-1.5 text-[0.65rem] text-[var(--color-paper)] shadow-[var(--shadow-paper-low)] transition-transform active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
        >
          {cardFlipped ? 'SHOW ID FRONT' : 'FLIP ID CARD'}
        </button>
        {cardFlipped && (
          <a
            href={profile.contactHubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playRef.current('click')}
            className="font-mono-label inline-flex items-center border border-[var(--color-paper)]/80 bg-[var(--color-paper)] px-3 py-1.5 text-[0.65rem] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-paper-low)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            QR LINK ↗
          </a>
        )}
      </div>

      {/* Soft dim overlay used during 80 -> 100% handover to Projects */}
      <div
        ref={dimOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[35] bg-[#0b0b0f] opacity-0"
      />

      {/* Real Mobile (< 768px) Vertical Stack Layout */}
      <div className="relative z-[var(--z-objects)] flex flex-col gap-6 px-5 py-16 md:hidden">
        {/* Mobile bare matte PVC ID card preview (front/back flip, real QR, 3 verified links — no X, no sleeve) */}
        <div className="relative mx-auto aspect-[54/86] w-[236px] overflow-hidden rounded-[12px] border border-[#2a2e38] bg-[#111217] text-[#f4f1ea] shadow-[0_20px_42px_rgba(6,10,24,0.5)]">
          {/* Genuine punched lanyard slot look */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[3.6%] h-[14px] w-[54px] -translate-x-1/2 rounded-full border border-white/25 bg-[#1f4fd8]"
          />
          {!cardFlipped ? (
            <div className="relative flex h-full flex-col justify-between p-4 pt-9">
              <div className="relative mx-auto w-[78%] overflow-hidden rounded-md border-2 border-[#f4f1ea]/90">
                <img
                  src="/images/id-portrait-clean.webp"
                  alt="Jagetheswaren K. portrait"
                  width={720}
                  height={900}
                  className="block aspect-[4/5] w-full object-cover object-top grayscale contrast-105"
                />
              </div>
              <div className="text-center">
                <p className="font-display text-lg font-black leading-tight text-[#f4f1ea]">
                  {profile.name}
                </p>
                <div className="mx-auto my-1.5 h-[2px] w-20 bg-[#1f4fd8]" />
                <p className="font-mono-label text-[0.6rem] text-[#f4f1ea]/82">{profile.role}</p>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-between p-4 pt-10">
              <div className="w-[74%] rounded-md bg-[#f4f1ea] p-2">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="QR code linking to GitHub contact hub"
                    className="block aspect-square w-full"
                  />
                )}
              </div>
              <div className="w-full text-center">
                <p className="font-display text-base font-bold text-[#f4f1ea]">Scan to connect</p>
                <div className="mx-auto my-2 h-[2px] w-24 bg-[#1f4fd8]" />
                <div className="flex items-center justify-center gap-3">
                  {(
                    [
                      { id: 'linkedin', icon: '/icons/linkedin.svg' },
                      { id: 'github', icon: '/icons/github.svg' },
                      { id: 'instagram', icon: '/icons/instagram.svg' },
                    ] as const
                  ).map((slot) => {
                    const social = profile.socials.find((s) => s.id === slot.id);
                    if (!social || !social.isConfigured) return null;
                    return (
                      <a
                        key={slot.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="flex h-[44px] w-[44px] items-center justify-center rounded-md border border-white/45 hover:bg-white/10"
                      >
                        <img src={slot.icon} alt="" className="h-5 w-5 brightness-0 invert" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            handleToggleFlip();
            playRef.current('click');
          }}
          className="font-mono-label mx-auto inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--color-paper)] bg-[var(--color-ink)] px-4 py-2 text-[0.68rem] text-[var(--color-paper)]"
        >
          {cardFlipped ? 'SHOW FRONT' : 'FLIP ID CARD'}
        </button>

        <article className="paper-sheet rounded-sm p-6 shadow-[var(--shadow-paper-mid)]">
          <p className="font-mono-label text-[0.62rem] text-[var(--accent-about)]">
            DOSSIER 01 · ABOUT
          </p>
          <h2 className="font-display mt-2 text-2xl font-black leading-tight text-[var(--color-ink)]">
            {profile.aboutHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {profile.aboutBody}
          </p>
          <ul className="mt-4 space-y-2 border-t border-[var(--color-ink)]/14 pt-3">
            {experienceEntries.map((item) => (
              <li key={item.id} className="text-xs">
                <span className="font-mono-label block text-[0.58rem] text-[var(--color-ink-subtle)]">
                  {item.date}
                </span>
                <span className="font-semibold text-[var(--color-ink)]">{item.organization}</span>
              </li>
            ))}
          </ul>
        </article>

        <div className="flex flex-wrap justify-center gap-2">
          {deskSkills.map((s) => (
            <Sticker key={s.id} className="rounded-sm px-2.5 py-1.5">
              <img src={s.icon} alt={s.label} width={18} height={18} className="h-[18px] w-[18px]" />
              <span className="font-mono-label text-[0.62rem] font-semibold text-[var(--color-ink)]">
                {s.label}
              </span>
            </Sticker>
          ))}
        </div>
      </div>
    </section>
  );
}
