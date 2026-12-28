import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { profile } from '@/data/profile';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { generateVerticalTearPaths } from '@/utils/tearPath';
import { PORTFOLIO_LETTERS, TearHeroLayer, type TearHeroRefs } from './Tear';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const HERO_STICKERS = [
  {
    sticker: STICKER_CATALOG.helloName,
    anchor: { xPct: 0.11, yPct: 0.80 },
    flyFrom: { x: -240, y: 120 },
    flyDelay: 0.12,
    width: 210,
    rotate: -8,
  },
  {
    sticker: STICKER_CATALOG.copyPaste,
    anchor: { xPct: 0.88, yPct: 0.77 },
    flyFrom: { x: 220, y: 80 },
    flyDelay: 0.24,
    width: 146,
    rotate: 7,
  },
  {
    sticker: STICKER_CATALOG.jkDevSeal,
    anchor: { xPct: 0.91, yPct: 0.43 },
    flyFrom: { x: 160, y: -90 },
    flyDelay: 0.24,
    flyDuration: 0.78,
    width: 112,
    rotate: 10,
  },
  {
    sticker: STICKER_CATALOG.sparkleViolet,
    anchor: { xPct: 0.08, yPct: 0.44 },
    flyFrom: { x: -140, y: -80 },
    flyDelay: 0.3,
    flyDuration: 0.75,
    width: 82,
    rotate: -12,
  },
];

interface MailSheetContentProps {
  side?: 'whole' | 'left' | 'right';
  tearSeed?: number;
}

/**
 * Shared visual surface for the incoming mail paper sheet.
 * Rendered once intact during arrival, then swapped seamlessly to left/right
 * clipped halves with matching jagged torn edges and exposed cotton fibers.
 */
function MailSheetFace({ side = 'whole' }: MailSheetContentProps) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden border border-[var(--color-ink)]/15 bg-[var(--color-paper)] p-[8%]"
      style={{
        backgroundImage: `
          radial-gradient(ellipse at 24% 18%, rgba(255, 255, 255, 0.72), transparent 55%),
          radial-gradient(ellipse at 82% 86%, rgba(11, 11, 15, 0.08), transparent 55%),
          url('/textures/paper-crumpled-color.jpg')
        `,
        backgroundSize: '100% 100%, 100% 100%, cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'normal, normal, multiply',
      }}
      data-sheet-side={side}
    >
      {/* Subtle horizontal letter-fold crease sitting calmly below the addressee name */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[62%] h-[1px] bg-[var(--color-ink)]/[0.06]"
        style={{
          boxShadow: '0 1px 0 rgba(255,255,255,0.55)',
        }}
      />

      {/* Minimal airmail corner stamp & header */}
      <div className="relative z-[1] flex items-start justify-between gap-4">
        <div>
          <p className="font-mono-label text-[0.65rem] text-[var(--color-ink-subtle)]">
            PERSONAL DISPATCH
          </p>
          <p className="font-mono-label mt-1 text-[0.6rem] text-[var(--color-ink-subtle)]/80">
            POLLACHI · TN
          </p>
        </div>

        {/* Simple stamped postmark border — handmade ink mark, zero emoji */}
        <div
          aria-hidden="true"
          className="flex h-12 w-10 rotate-3 flex-col items-center justify-center border border-dashed border-[var(--color-ink)]/35 p-1 text-center"
        >
          <span className="font-mono-label text-[0.55rem] font-bold leading-none text-[var(--color-ink)]/65">
            JK
          </span>
          <span className="font-mono-label mt-1 text-[0.42rem] leading-none text-[var(--color-ink-subtle)]">
            2026
          </span>
        </div>
      </div>

      {/* Center addressee lettering inviting the tear */}
      <div className="relative z-[1] my-auto py-4 text-center">
        <p className="font-mono-label text-[0.62rem] tracking-[0.22em] text-[var(--color-ink-subtle)]">
          TO · READER
        </p>
        <p className="font-display mt-3 whitespace-nowrap text-[clamp(1.22rem,2.1vw,1.95rem)] font-black leading-[1.08] text-[var(--color-ink)]">
          {profile.name}
        </p>
        <div
          aria-hidden="true"
          className="mx-auto mt-4 h-[1px] w-16 bg-[var(--color-ink)]/25"
        />
        <p className="font-mono-label mt-3 text-[0.64rem] text-[var(--color-ink-muted)]">
          {profile.role} · {profile.focus}
        </p>
      </div>

      {/* Quiet bottom tear mark cue */}
      <div className="relative z-[1] flex items-end justify-between border-t border-[var(--color-ink)]/12 pt-3">
        <span className="font-mono-label text-[0.58rem] text-[var(--color-ink-subtle)]">
          FOLD 01
        </span>
        <span className="font-mono-label text-[0.58rem] text-[var(--color-ink-subtle)]">
          TEAR ALONG CENTER ↕
        </span>
      </div>
    </div>
  );
}

/**
 * Scene 1 + Scene 2 seamless opening stage.
 * - Opens on a plain warm desk/paper surface with only a handwritten scroll arrow.
 * - Scrolling flies the 3:4 mail sheet in along a curved wind bezier (+14deg -> -2deg),
 *   tightening its drop shadow as it lands.
 * - Continued scrolling tears the sheet cleanly from the center into two jagged halves
 *   with exposed lighter cotton fibers, peeling outward (-8deg / +8deg) to reveal the
 *   crumpled paper hero directly underneath with zero jump.
 */
export function MailPaperScene() {
  const containerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const sheetGroupRef = useRef<HTMLDivElement | null>(null);
  const sheetShadowRef = useRef<HTMLDivElement | null>(null);
  const wholeSheetRef = useRef<HTMLDivElement | null>(null);
  const leftHalfRef = useRef<HTMLDivElement | null>(null);
  const rightHalfRef = useRef<HTMLDivElement | null>(null);
  const tearShadowRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const heroRefs = useRef<TearHeroRefs | null>(null);
  const hasPlayedTearRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const tear = useMemo(() => generateVerticalTearPaths(202604, 52, 2.7), []);

  useGSAP(
    () => {
      const container = containerRef.current;
      const hero = heroRefs.current;
      if (!container || !hero) return;

      // Reduced motion: simple clean hero reveal with no pinned scroll travel or tearing
      if (reducedMotion) {
        if (sheetGroupRef.current) gsap.set(sheetGroupRef.current, { display: 'none' });
        if (scrollHintRef.current) gsap.set(scrollHintRef.current, { display: 'none' });
        if (leftCurtainRef.current) gsap.set(leftCurtainRef.current, { display: 'none' });
        if (rightCurtainRef.current) gsap.set(rightCurtainRef.current, { display: 'none' });
        hero.letters.forEach((el, idx) => {
          if (!el) return;
          const cfg = PORTFOLIO_LETTERS[idx];
          gsap.set(el, { y: cfg.offsetY, rotation: cfg.rotate, opacity: 1 });
        });
        gsap.set(
          [hero.portrait, hero.factsLeft, hero.factsRight, hero.tornBottom, hero.yearTag].filter(
            Boolean,
          ),
          { clearProps: 'all', opacity: 1 },
        );
        if (hero.portrait) {
          gsap.set(hero.portrait, { pointerEvents: 'auto' });
        }
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.isMobile);
          const bounceScale = isMobile ? 0.44 : 1;

          // Initial hero state hidden behind the plain opening & incoming mail sheet
          hero.letters.forEach((el, idx) => {
            if (!el) return;
            const cfg = PORTFOLIO_LETTERS[idx];
            gsap.set(el, {
              y: cfg.offsetY * bounceScale - 110,
              rotation: cfg.rotate * 1.4,
              opacity: 0,
            });
          });
          if (hero.portrait) {
            gsap.set(hero.portrait, { y: 28, scale: 0.92, opacity: 1, pointerEvents: 'none' });
          }
          if (hero.actions) {
            gsap.set(hero.actions, { opacity: 0, y: 10 });
          }
          if (hero.factsLeft) {
            gsap.set(hero.factsLeft, { x: -18, opacity: 0 });
          }
          if (hero.factsRight) {
            gsap.set(hero.factsRight, { x: 18, opacity: 0 });
          }
          if (hero.yearTag) {
            gsap.set(hero.yearTag, { y: -16, opacity: 0 });
          }
          if (hero.tornBottom) {
            gsap.set(hero.tornBottom, { y: 0 });
          }
          if (hero.paperBg) {
            gsap.set(hero.paperBg, { y: 0 });
          }

          // Hero sits ready behind the split warm-paper curtains so only the opening tear reveals it
          const leftCurtain = leftCurtainRef.current;
          const rightCurtain = rightCurtainRef.current;
          if (leftCurtain) gsap.set(leftCurtain, { xPercent: 0 });
          if (rightCurtain) gsap.set(rightCurtain, { xPercent: 0 });

          // Initial mail sheet state: off-screen top-right, rotated +14deg, elevated softly
          const sheetGroup = sheetGroupRef.current;
          const sheetShadow = sheetShadowRef.current;
          const wholeSheet = wholeSheetRef.current;
          const leftHalf = leftHalfRef.current;
          const rightHalf = rightHalfRef.current;
          const tearShadow = tearShadowRef.current;
          const hint = scrollHintRef.current;

          if (sheetGroup) {
            gsap.set(sheetGroup, {
              x: isMobile ? window.innerWidth * 0.86 : window.innerWidth * 0.72,
              y: isMobile ? -window.innerHeight * 0.62 : -window.innerHeight * 0.58,
              rotation: 14,
              scale: 1.14,
            });
          }
          if (sheetShadow) {
            gsap.set(sheetShadow, {
              x: 42,
              y: 66,
              scale: 1.06,
              opacity: 0.12,
              filter: 'blur(28px)',
            });
          }
          if (wholeSheet) gsap.set(wholeSheet, { autoAlpha: 1 });
          if (leftHalf) {
            gsap.set(leftHalf, {
              autoAlpha: 0,
              xPercent: 0,
              yPercent: 0,
              rotation: 0,
              transformOrigin: '18% 88%',
            });
          }
          if (rightHalf) {
            gsap.set(rightHalf, {
              autoAlpha: 0,
              xPercent: 0,
              yPercent: 0,
              rotation: 0,
              transformOrigin: '82% 88%',
            });
          }
          if (tearShadow) gsap.set(tearShadow, { opacity: 0 });

          hasPlayedTearRef.current = false;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: container,
              start: 'top top',
              end: isMobile ? '+=230%' : '+=300%',
              pin: true,
              scrub: 1.2,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                // Play paper tear Foley once when crossing into the rip phase (muted by default)
                if (self.progress >= 0.42 && !hasPlayedTearRef.current) {
                  hasPlayedTearRef.current = true;
                  playRef.current('tear');
                } else if (self.progress < 0.28) {
                  hasPlayedTearRef.current = false;
                }
              },
            },
          });

          // 0.00 -> 0.08: Handwritten scroll hint fades on first scroll
          if (hint) {
            tl.to(
              hint,
              {
                opacity: 0,
                y: 12,
                duration: 0.08,
                ease: 'power2.out',
              },
              0,
            );
          }

          // 0.00 -> 0.34: Mail paper drifts in on a wind-blown cubic curve, lands at center (-2deg)
          if (sheetGroup) {
            tl.to(
              sheetGroup,
              {
                motionPath: {
                  path: [
                    {
                      x: isMobile ? window.innerWidth * 0.28 : window.innerWidth * 0.26,
                      y: isMobile ? -window.innerHeight * 0.24 : -window.innerHeight * 0.2,
                    },
                    {
                      x: isMobile ? -window.innerWidth * 0.08 : -window.innerWidth * 0.06,
                      y: isMobile ? window.innerHeight * 0.04 : window.innerHeight * 0.03,
                    },
                    { x: 0, y: 0 },
                  ],
                  curviness: 1.35,
                },
                scale: 1,
                duration: 0.34,
                ease: 'power2.out',
              },
              0.01,
            );

            // Side-to-side flutter sway during flight, settling cleanly at -2deg
            tl.to(
              sheetGroup,
              {
                keyframes: [
                  { rotation: 7, duration: 0.1 },
                  { rotation: -5.5, duration: 0.11 },
                  { rotation: 1.2, duration: 0.08 },
                  { rotation: -2, duration: 0.06 },
                ],
                ease: 'sine.inOut',
              },
              0.01,
            );
          }

          // Shadow tightens, darkens, and pulls close underneath as paper settles onto surface
          if (sheetShadow) {
            tl.to(
              sheetShadow,
              {
                x: 8,
                y: 22,
                scale: 0.99,
                opacity: 0.28,
                filter: 'blur(16px)',
                duration: 0.34,
                ease: 'power2.out',
              },
              0.01,
            );
          }

          // 0.40 -> 0.43: Tiny tactile anticipation tug right before the rip starts
          if (sheetGroup) {
            tl.to(
              sheetGroup,
              { scale: 1.018, rotation: -1.6, duration: 0.04, ease: 'power1.inOut' },
              0.38,
            );
          }

          // Instant swap from single sheet to matching left + right torn halves at seam
          if (wholeSheet && leftHalf && rightHalf) {
            tl.set(wholeSheet, { autoAlpha: 0 }, 0.42);
            tl.set([leftHalf, rightHalf], { autoAlpha: 1 }, 0.42);
          }
          if (tearShadow) {
            tl.to(tearShadow, { opacity: 0.35, duration: 0.06, ease: 'power2.out' }, 0.42);
            tl.to(tearShadow, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.52);
          }
          if (sheetShadow) {
            tl.to(sheetShadow, { opacity: 0, duration: 0.14, ease: 'power2.out' }, 0.42);
          }

          // Warm outer paper curtains slide cleanly past edges with slight delay so no harsh vertical slit shows above/below the card mid-rip
          if (leftCurtain) {
            tl.to(
              leftCurtain,
              { xPercent: -102, opacity: 0, duration: 0.22, ease: 'power2.inOut' },
              0.45,
            );
          }
          if (rightCurtain) {
            tl.to(
              rightCurtain,
              { xPercent: 102, opacity: 0, duration: 0.22, ease: 'power2.inOut' },
              0.45,
            );
          }

          // 0.42 -> 0.80: The two torn halves peel outward with rough edges & cast weight
          if (leftHalf) {
            tl.to(
              leftHalf,
              {
                xPercent: isMobile ? -118 : -138,
                yPercent: 20,
                rotation: -8,
                scale: 1.04,
                duration: 0.34,
                ease: 'power2.inOut',
              },
              0.42,
            );
            tl.to(leftHalf, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0.68);
          }

          if (rightHalf) {
            tl.to(
              rightHalf,
              {
                xPercent: isMobile ? 118 : 138,
                yPercent: 24,
                rotation: 8,
                scale: 1.04,
                duration: 0.34,
                ease: 'power2.inOut',
              },
              0.42,
            );
            tl.to(rightHalf, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0.68);
          }

          // 0.48 -> 0.86: Giant PORTFOLIO letters drop in one by one with a crisp bounce
          hero.letters.forEach((el, idx) => {
            if (!el) return;
            const cfg = PORTFOLIO_LETTERS[idx];
            tl.to(
              el,
              {
                y: cfg.offsetY * bounceScale,
                rotation: cfg.rotate,
                opacity: 1,
                duration: 0.16,
                ease: 'back.out(1.6)',
              },
              0.48 + idx * 0.025,
            );
          });

          // Cut-out portrait stays 100% opaque behind the mail halves (no green bleed through shirt!)
          if (hero.portrait) {
            tl.to(
              hero.portrait,
              {
                y: 0,
                scale: 1,
                duration: 0.28,
                ease: 'power3.out',
              },
              0.5,
            );
          }

          // Reveal bottom action strip & enable ProfileCard hover/click once the tearing mail halves clear past it
          if (hero.actions) {
            tl.to(
              hero.actions,
              {
                opacity: 1,
                y: 0,
                duration: 0.14,
                ease: 'power2.out',
              },
              0.72,
            );
          }
          if (hero.portrait) {
            tl.set(hero.portrait, { pointerEvents: 'auto' }, 0.72);
          }

          // Quiet side facts settle in slightly staggered
          if (hero.factsLeft) {
            tl.to(
              hero.factsLeft,
              { x: 0, opacity: 1, duration: 0.2, ease: 'power2.out' },
              0.62,
            );
          }
          if (hero.factsRight) {
            tl.to(
              hero.factsRight,
              { x: 0, opacity: 1, duration: 0.2, ease: 'power2.out' },
              0.66,
            );
          }
          if (hero.yearTag) {
            tl.to(
              hero.yearTag,
              { y: 0, opacity: 1, duration: 0.18, ease: 'back.out(1.4)' },
              0.7,
            );
          }

          // 0.78 -> 1.00: Subtle resting hold + ragged edge parallax together against --accent-hero
          if (hero.tornBottom) {
            tl.to(hero.tornBottom, { y: -10, duration: 0.22, ease: 'none' }, 0.78);
          }
          if (hero.paperBg) {
            tl.to(hero.paperBg, { y: -10, duration: 0.22, ease: 'none' }, 0.78);
          }
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={containerRef}
      id="scene-mail-paper"
      aria-label="Opening mail paper and hero reveal"
      className="relative h-screen w-full overflow-hidden bg-[var(--color-paper-warm)]"
      style={{
        backgroundImage: `
          radial-gradient(ellipse at 22% 16%, rgba(255, 255, 255, 0.36), transparent 55%),
          radial-gradient(ellipse at center, transparent 60%, rgba(11, 11, 15, 0.1) 100%)
        `,
      }}
    >
      <div ref={stageRef} className="relative h-full w-full">
        {/* Scene 2 hero sits directly behind the split curtains & tearing sheet (zero jump) */}
        <div className="absolute inset-0 z-[1]">
          <TearHeroLayer ref={heroRefs} />
        </div>

        {/* Plain warm-paper opening curtains parted cleanly by the center tear */}
        <div
          ref={leftCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[8] w-[51.5%] bg-[var(--color-paper-warm)]"
          style={{
            backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.34), transparent 65%)',
            willChange: 'transform',
          }}
        />
        <div
          ref={rightCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[8] w-[51.5%] bg-[var(--color-paper-warm)]"
          style={{
            backgroundImage: 'radial-gradient(ellipse at 70% 20%, rgba(255,255,255,0.22), transparent 65%)',
            willChange: 'transform',
          }}
        />

        {/* Minimal handwritten arrow scroll cue — visible only before first scroll */}
        <div
          ref={scrollHintRef}
          className="pointer-events-none absolute inset-x-0 bottom-10 z-[25] flex flex-col items-center justify-center gap-1.5 text-[var(--color-ink)]/70"
          style={{ willChange: 'transform, opacity' }}
        >
          <span className="font-display text-sm italic tracking-wide">scroll</span>
          <svg
            width="28"
            height="42"
            viewBox="0 0 28 42"
            fill="none"
            aria-hidden="true"
            className="stroke-current"
          >
            <path
              d="M15 2 C11 12, 19 22, 14 38"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M7 31 C10 34, 12 36, 14 39 C16 36, 19 33, 22 30"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Incoming Mail Paper sheet (3:4 aspect, 78vw mobile / 46vw desktop clamped to height) */}
        <div className="pointer-events-none absolute inset-0 z-[20] flex items-center justify-center">
          <div
            ref={sheetGroupRef}
            className="relative aspect-[3/4] w-[78vw] max-h-[82vh] md:w-[min(46vw,60vh)]"
            style={{ willChange: 'transform' }}
          >
            {/* Dynamic altitude-reactive contact shadow */}
            <div
              ref={sheetShadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#0b0b0f]"
              style={{ willChange: 'transform, opacity, filter' }}
            />

            {/* Soft dark shadow revealed right at the tearing center */}
            <div
              ref={tearShadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1/2 w-12 -translate-x-1/2 bg-[#0b0b0f]/40 blur-xl"
              style={{ willChange: 'opacity' }}
            />

            {/* Intact sheet shown during flight & anticipation */}
            <div
              ref={wholeSheetRef}
              className="absolute inset-0 shadow-[0_14px_30px_rgba(11,11,15,0.16)]"
            >
              <MailSheetFace side="whole" />
            </div>

            {/* Left torn half */}
            <div
              ref={leftHalfRef}
              className="absolute inset-0"
              style={{
                willChange: 'transform, opacity',
                filter: 'drop-shadow(6px 14px 22px rgba(11,11,15,0.28))',
              }}
            >
              {/* Exposed white cotton fiber lip peeking past left torn edge */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon points={tear.leftFiberEdge} fill="#fbfaf7" opacity="0.98" />
              </svg>
              <div className="relative h-full w-full" style={{ clipPath: tear.leftClip }}>
                <MailSheetFace side="left" />
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polyline
                  points={tear.seamPoints}
                  fill="none"
                  stroke="rgba(11,11,15,0.14)"
                  strokeWidth="0.3"
                />
              </svg>
            </div>

            {/* Right torn half */}
            <div
              ref={rightHalfRef}
              className="absolute inset-0"
              style={{
                willChange: 'transform, opacity',
                filter: 'drop-shadow(-6px 14px 22px rgba(11,11,15,0.28))',
              }}
            >
              {/* Exposed white cotton fiber lip peeking past right torn edge */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polygon points={tear.rightFiberEdge} fill="#fbfaf7" opacity="0.98" />
              </svg>
              <div className="relative h-full w-full" style={{ clipPath: tear.rightClip }}>
                <MailSheetFace side="right" />
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polyline
                  points={tear.seamPoints}
                  fill="none"
                  stroke="rgba(11,11,15,0.14)"
                  strokeWidth="0.3"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Full-scene free-dragging sticker arena (confined strictly to Home 01–02) */}
      <FreeStickerLayer stickers={HERO_STICKERS} zClassName="z-[26]" />
    </section>
  );
}
