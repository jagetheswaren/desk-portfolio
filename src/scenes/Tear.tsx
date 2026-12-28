import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '@/data/profile';
import { useAudio } from '@/hooks/useAudio';
import { useLenis } from '@/hooks/useLenis';
import { generateHorizontalTearPath } from '@/utils/tearPath';
import { Magnet } from '@/components/react-bits/Magnet';
import { DecryptedText } from '@/components/react-bits/DecryptedText';
import { ProfileCard } from '@/components/react-bits/ProfileCard';

/**
 * Exact per-letter baseline offset & rotation from Section 8 brief:
 * P 0px -2deg, O 28px 4deg, R -18px -5deg, T -40px 2deg,
 * F 10px -3deg, O 36px 5deg, L -8px -2deg, I 22px 3deg, O 0px -4deg
 */
export const PORTFOLIO_LETTERS = [
  { char: 'P', offsetY: 0, rotate: -2 },
  { char: 'O', offsetY: 28, rotate: 4 },
  { char: 'R', offsetY: -18, rotate: -5 },
  { char: 'T', offsetY: -40, rotate: 2 },
  { char: 'F', offsetY: 10, rotate: -3 },
  { char: 'O', offsetY: 36, rotate: 5 },
  { char: 'L', offsetY: -8, rotate: -2 },
  { char: 'I', offsetY: 22, rotate: 3 },
  { char: 'O', offsetY: 0, rotate: -4 },
] as const;

export interface TearHeroRefs {
  letters: Array<HTMLSpanElement | null>;
  portrait: HTMLDivElement | null;
  factsLeft: HTMLDivElement | null;
  factsRight: HTMLDivElement | null;
  tornBottom: HTMLDivElement | null;
  paperBg: HTMLDivElement | null;
  yearTag: HTMLSpanElement | null;
  actions: HTMLDivElement | null;
}

/**
 * Scene 2 — Crumpled off-white paper hero layered directly behind the tearing mail sheet
 * so the reveal happens seamlessly with zero jump.
 */
export const TearHeroLayer = forwardRef<TearHeroRefs>(function TearHeroLayer(_, ref) {
  const lettersRef = useRef<Array<HTMLSpanElement | null>>([]);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const factsLeftRef = useRef<HTMLDivElement | null>(null);
  const factsRightRef = useRef<HTMLDivElement | null>(null);
  const tornBottomRef = useRef<HTMLDivElement | null>(null);
  const paperBgRef = useRef<HTMLDivElement | null>(null);
  const yearTagRef = useRef<HTMLSpanElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);

  const bottomTear = useMemo(() => generateHorizontalTearPath(77112, 108, 1.45), []);
  const lenis = useLenis();
  const { play } = useAudio();

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.05 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  useImperativeHandle(ref, () => ({
    get letters() {
      return lettersRef.current;
    },
    get portrait() {
      return portraitRef.current;
    },
    get factsLeft() {
      return factsLeftRef.current;
    },
    get factsRight() {
      return factsRightRef.current;
    },
    get tornBottom() {
      return tornBottomRef.current;
    },
    get paperBg() {
      return paperBgRef.current;
    },
    get yearTag() {
      return yearTagRef.current;
    },
    get actions() {
      return actionsRef.current;
    },
  }));

  return (
    <div
      id="scene-tear-hero"
      aria-label="Hero: Jagetheswaren K. portfolio"
      className="relative h-full w-full overflow-hidden bg-[var(--accent-hero)]"
    >
      {/* Crumpled off-white paper upper sheet — clipped continuously along its hand-torn bottom edge */}
      <div
        ref={paperBgRef}
        className="pointer-events-none absolute inset-x-0 top-[-18px] bottom-0 z-[10]"
        style={{ willChange: 'transform' }}
      >
        <div
          className="h-full w-full bg-[var(--color-paper)]"
          style={{
            clipPath: bottomTear.topClip,
            backgroundImage: `
              radial-gradient(ellipse at 18% 12%, rgba(255, 255, 255, 0.72), transparent 55%),
              radial-gradient(ellipse at 84% 76%, rgba(11, 11, 15, 0.06), transparent 58%),
              url('/textures/paper-crumpled-color.jpg')
            `,
            backgroundSize: '100% 100%, 100% 100%, cover',
            backgroundPosition: 'center',
            backgroundBlendMode: 'normal, normal, multiply',
          }}
        />
      </div>

      {/* Exposed cotton-fiber lip & soft rip shadow directly along the bottom tear */}
      <div
        ref={tornBottomRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[-18px] bottom-0 z-[11]"
        style={{ willChange: 'transform' }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polyline
            points={bottomTear.shadowLine}
            fill="none"
            stroke="rgba(11, 11, 15, 0.22)"
            strokeWidth="0.65"
          />
          <polygon points={bottomTear.fiberLip} fill="#fbfaf7" />
        </svg>
      </div>

      {/* Quiet mono year tag positioned cleanly above the final O — zero overlap with I */}
      <span
        ref={yearTagRef}
        aria-hidden="true"
        className="font-mono-label pointer-events-none absolute right-[8%] top-[9.5vh] z-[14] hidden -rotate-6 text-[length:var(--fs-lg)] font-bold tracking-[0.06em] text-[var(--color-ink)]/75 sm:inline-block md:right-[10%] md:top-[10vh]"
        style={{ willChange: 'transform, opacity' }}
      >
        &rsquo;26
      </span>

      {/* Giant bouncing PORTFOLIO word behind the portrait */}
      <div className="pointer-events-none absolute inset-x-0 top-[15vh] z-[13] flex justify-center px-3 sm:top-[13vh] md:top-[14vh]">
        <h1
          aria-label="PORTFOLIO"
          className="font-poster hero-bounce-word flex items-baseline justify-center leading-[0.82] text-[var(--color-ink)] select-none"
          style={{
            fontSize: 'clamp(3.3rem, 13.4vw, 13rem)',
            letterSpacing: '-0.04em',
          }}
        >
          {PORTFOLIO_LETTERS.map((item, idx) => (
            <span
              key={`${item.char}-${idx}`}
              ref={(el) => {
                lettersRef.current[idx] = el;
              }}
              aria-hidden="true"
              className="hero-letter inline-block"
              style={{
                ['--letter-y' as string]: `${item.offsetY}px`,
                ['--letter-rot' as string]: `${item.rotate}deg`,
                marginLeft: idx === 0 ? '0' : idx === 7 ? '0.02em' : '-0.012em',
                willChange: 'transform, opacity',
              }}
            >
              {item.char}
            </span>
          ))}
        </h1>
      </div>

      {/* Small side facts — left side (stacked cleanly above portrait shoulders on mobile) */}
      <div
        ref={factsLeftRef}
        className="absolute left-5 top-[34vh] z-[16] max-w-[44%] sm:left-10 sm:top-[50vh] sm:max-w-[16rem] md:left-[7%] md:top-[54vh]"
        style={{ willChange: 'transform, opacity' }}
      >
        <p className="font-display text-[clamp(0.95rem,1.8vw,1.35rem)] font-black leading-tight text-[var(--color-ink)]">
          {profile.heroFactsLeft[0]}
        </p>
        <p className="font-mono-label mt-1.5 text-[0.65rem] font-medium text-[var(--color-ink)]/82 sm:text-[length:var(--fs-xs)]">
          {profile.heroFactsLeft[1]}
        </p>
        <p className="mt-2.5 hidden max-w-[24ch] text-xs leading-relaxed text-[var(--color-ink)]/80 sm:block">
          Building intelligent software, AI tools, and interactive 3D web experiences.
        </p>
        <div className="mt-2.5 hidden flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-label text-[0.58rem] font-semibold text-[var(--color-ink)]/80 sm:flex">
          <a
            href="https://github.com/jagetheswaren"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--color-ink)]/35 underline-offset-2 hover:text-[#1f4fd8]"
          >
            GitHub ↗
          </a>
          <a
            href="https://www.linkedin.com/in/jagetheswaren-k/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--color-ink)]/35 underline-offset-2 hover:text-[#1f4fd8]"
          >
            LinkedIn ↗
          </a>
          <a
            href={profile.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--color-ink)]/35 underline-offset-2 hover:text-[#1f4fd8]"
          >
            LeetCode ↗
          </a>
        </div>
      </div>

      {/* Small side facts — right side */}
      <div
        ref={factsRightRef}
        className="absolute right-5 top-[34vh] z-[16] max-w-[46%] text-right sm:right-10 sm:top-[52vh] sm:max-w-[15rem] md:right-[7%] md:top-[56vh]"
        style={{ willChange: 'transform, opacity' }}
      >
        {profile.heroFactsRight.map((line, i) => (
          <p
            key={line}
            className={
              i === 0
                ? 'font-display text-[clamp(0.9rem,1.6vw,1.2rem)] font-bold leading-snug text-[var(--color-ink)]'
                : 'font-mono-label mt-1 text-[0.62rem] font-medium leading-relaxed text-[var(--color-ink)]/82 sm:text-[0.66rem]'
            }
          >
            {line}
          </p>
        ))}
      </div>

      {/* Interactive React Bits ProfileCard replacing the static hero cutout */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[15] flex justify-center sm:bottom-5 md:bottom-6">
        <div
          ref={portraitRef}
          className="pointer-events-none w-fit origin-bottom"
          style={{ willChange: 'transform, opacity' }}
        >
          <div className="origin-bottom scale-[0.82] sm:scale-[0.86] md:scale-[0.84] lg:scale-[0.9] [@media(min-width:1024px)_and_(min-height:800px)]:scale-100">
            <ProfileCard
              name={profile.name}
              title={profile.role}
              handle={profile.githubUsername}
              status="Available"
              contactText="Contact"
              avatarUrl="/images/id-portrait-clean.webp"
              miniAvatarUrl="/images/id-portrait-clean.webp"
              iconUrl="/textures/jk-holo-pattern.svg"
              backdropColor="#15141c"
              holo={1}
              glare={1}
              tiltStrength={25}
              parallax={0}
              radius={28}
              enableTilt={true}
              intro={true}
              showUserInfo={true}
              enableMobileTilt
              theme="dark"
              className="profile-card--studio"
              onContactClick={() => {
                play('click');
                jumpTo('scene-contact');
              }}
            />
          </div>
        </div>
      </div>

      {/* Restrained direct archival actions flanking the card on the green strip (revealed after tear clears) */}
      <div
        ref={actionsRef}
        className="pointer-events-none absolute inset-x-6 bottom-3.5 z-[17] hidden items-center justify-between text-[var(--color-ink)] sm:flex sm:inset-x-10"
        style={{ willChange: 'opacity, transform' }}
      >
        <span className="font-mono-label text-[0.64rem] font-semibold">
          <DecryptedText text="01 / DESK EDITION · V8" speedMs={22} />
        </span>
        <div className="pointer-events-auto flex items-center gap-2.5">
          <Magnet strength={0.2}>
            <Link
              to="/work"
              className="font-mono-label inline-flex items-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-3 py-1.5 text-[0.62rem] font-bold text-[var(--color-ink)] shadow-[0_2px_0_var(--color-ink)] transition-transform active:translate-y-[2px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-ink)]"
            >
              Explore Work →
            </Link>
          </Magnet>
          <Magnet strength={0.2}>
            <button
              type="button"
              onClick={() => jumpTo('scene-scanner')}
              className="font-mono-label cursor-pointer border border-[var(--color-ink)] bg-[var(--color-ink)] px-3 py-1.5 text-[0.62rem] font-bold text-[var(--color-paper)] transition-transform active:translate-y-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-ink)]"
            >
              Resume ↓
            </button>
          </Magnet>
        </div>
      </div>
    </div>
  );
});

/**
 * Default export kept for architectural consistency with /src/scenes.
 * The hero layer is mounted inside MailPaperScene for a seamless zero-jump tear.
 */
export function TearScene() {
  return null;
}
