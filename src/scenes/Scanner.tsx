import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { profile } from '@/data/profile';
import { experienceEntries } from '@/data/experience';
import { projects } from '@/data/projects';
import { useAudio } from '@/hooks/useAudio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Toast } from '@/components/Toast';
import { FreeStickerLayer } from '@/components/FreeStickerLayer';
import { STICKER_CATALOG } from '@/data/stickers';

const SCANNER_STICKERS = [
  {
    sticker: STICKER_CATALOG.futureReady,
    anchor: { xPct: 0.90, yPct: 0.50 },
    flyFrom: { x: 220, y: 0 },
    flyDelay: 0.12,
    width: 152,
    rotate: 9,
  },
  {
    sticker: STICKER_CATALOG.fps60,
    anchor: { xPct: 0.09, yPct: 0.52 },
    flyFrom: { x: -200, y: 20 },
    flyDelay: 0.24,
    width: 126,
    rotate: -8,
  },
  {
    sticker: STICKER_CATALOG.debugMode,
    anchor: { xPct: 0.10, yPct: 0.84 },
    flyFrom: { x: -180, y: 100 },
    flyDelay: 0.34,
    width: 138,
    rotate: 6,
  },
];

/**
 * Scene 6 — Flatbed resume scanner lying on the blue cutting mat.
 * Scrolling sweeps a bright horizontal light bar top-to-bottom across the glass,
 * revealing the resume sheet behind it via clip-path. Plays a procedural scanner hum once on enter.
 * Button downloads /images/resume.pdf (safely checks existence first so no 404 HTML saves as PDF).
 */
export function ScannerScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scanBarRef = useRef<HTMLDivElement | null>(null);
  const resumeMaskRef = useRef<HTMLDivElement | null>(null);
  const ledRef = useRef<HTMLSpanElement | null>(null);
  const playedRef = useRef(false);

  const [toast, setToast] = useState<string | null>(null);
  const [resumeStatus, setResumeStatus] = useState<'idle' | 'checking' | 'missing'>('idle');

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const handleDownload = async () => {
    playRef.current('click');
    setResumeStatus('checking');
    try {
      const res = await fetch(profile.resumePath, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      if (!res.ok || !contentType.includes('pdf')) {
        setResumeStatus('missing');
        showToast('Resume PDF not uploaded yet (public/images/resume.pdf)');
        return;
      }
      setResumeStatus('idle');
      const a = document.createElement('a');
      a.href = profile.resumePath;
      a.download = 'Jagetheswaren-K-Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setResumeStatus('missing');
      showToast('Resume PDF not uploaded yet (public/images/resume.pdf)');
    }
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      const bar = scanBarRef.current;
      const mask = resumeMaskRef.current;
      if (!section || !bar || !mask) return;

      if (reducedMotion) {
        gsap.set(mask, { clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(bar, { opacity: 0 });
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        gsap.set(mask, { clipPath: 'inset(0% 0% 100% 0%)' });
        gsap.set(bar, { top: '0%', opacity: 0.95 });

        ScrollTrigger.create({
          trigger: section,
          start: 'top 65%',
          onEnter: () => {
            if (!playedRef.current) {
              playedRef.current = true;
              playRef.current('scanner');
            }
          },
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=150%',
            pin: true,
            scrub: 0.95,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              mask.style.clipPath = `inset(0% 0% ${Math.max(0, 100 - p * 100).toFixed(2)}% 0%)`;
              if (ledRef.current) {
                ledRef.current.style.backgroundColor = p > 0.96 ? '#65d87e' : '#35c4e6';
              }
            },
          },
        });

        tl.to(bar, { top: '100%', ease: 'none', duration: 0.96 }, 0);
        tl.to(bar, { opacity: 0, duration: 0.04, ease: 'power1.out' }, 0.96);
      });

      mm.add('(max-width: 767px)', () => {
        gsap.set(mask, { clipPath: 'inset(0% 0% 100% 0%)' });
        gsap.set(bar, { top: '0%', opacity: 0.9 });
        ScrollTrigger.create({
          trigger: section,
          start: 'top 55%',
          once: true,
          onEnter: () => {
            playRef.current('scanner');
            gsap.to(bar, { top: '100%', duration: 1.4, ease: 'power2.inOut', onComplete: () => { gsap.to(bar, { opacity: 0, duration: 0.25 }); } });
            const obj = { p: 0 };
            gsap.to(obj, {
              p: 100,
              duration: 1.4,
              ease: 'power2.inOut',
              onUpdate: () => {
                mask.style.clipPath = `inset(0% 0% ${(100 - obj.p).toFixed(2)}% 0%)`;
              },
            });
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const featuredProjects = projects.slice(0, 6);

  return (
    <section
      ref={sectionRef}
      id="scene-scanner"
      aria-label="Flatbed resume scanner"
      className="cutting-mat-surface relative flex min-h-screen w-full items-center justify-center px-5 py-20 md:h-screen md:items-start md:pt-20 md:pb-8"
    >
      <div className="flex w-full max-w-3xl flex-col items-center">
        {/* Quiet top label + direct download bypass for recruiters */}
        <div className="mb-3.5 flex w-full flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p
              className="font-mono-label text-[length:var(--fs-xs)] font-bold"
              style={{ color: 'rgba(244, 241, 234, 0.85)' }}
            >
              06 · Resume Scanner
            </p>
            <h2 className="font-display mt-1 text-[clamp(1.75rem,3vw,2.4rem)] font-black text-[var(--color-paper)]">
              Scan &amp; Download
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void handleDownload()}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center border border-[var(--color-paper)]/55 bg-[var(--color-ink)]/70 px-3 py-1.5 text-[0.62rem] font-semibold text-[var(--color-paper)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] md:min-h-0"
          >
            Direct PDF ↓
          </button>
        </div>

        {/* Industrial flatbed scanner body */}
        <div className="relative w-full rounded-md border-2 border-[#0b0b0f] bg-[#1e222b] p-3.5 shadow-[0_28px_60px_rgba(6,10,24,0.52)] sm:p-4">
          {/* Scanner top chrome bezel bar */}
          <div className="mb-2.5 flex items-center justify-between gap-3 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2.5">
              <span
                ref={ledRef}
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#35c4e6]"
              />
              <span className="font-mono-label text-[0.62rem] text-[#f4f1ea]/80">
                FLATBED · A4 OPTICAL SCAN
              </span>
            </div>
            <span className="font-mono-label hidden text-[0.58rem] text-[#f4f1ea]/72 sm:inline-block">
              300 DPI · JK-SCAN
            </span>
          </div>

          {/* Glass platen bed with physical L registration corner crop marks */}
          <div className="relative overflow-hidden border border-[#0b0b0f] bg-[#0f131b] p-3 sm:p-3.5">
            <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-white/25" />
            {/* Subtle glass platen sheen & left-edge mm guide ticks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(125deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.02) 24%, transparent 48%, rgba(255,255,255,0.03) 76%, transparent 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1.5 w-1.5 opacity-35"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, #f4f1ea 0px, #f4f1ea 1px, transparent 1px, transparent 10px)',
              }}
            />

            {/* Resume A4 preview sheet revealed by clip-path trailing the light bar */}
            <div
              ref={resumeMaskRef}
              className="paper-sheet relative z-[2] mx-auto w-full max-w-[560px] border-b-2 border-[#c8c2b4] p-5 text-[var(--color-ink)] shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:px-7 sm:py-5"
              style={{ willChange: 'clip-path' }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[var(--color-ink)] pb-3">
                <div>
                  <h3 className="font-display text-2xl font-black leading-none text-[var(--color-ink)]">
                    {profile.name}
                  </h3>
                  <p className="font-mono-label mt-1.5 text-[0.62rem] text-[var(--color-ink-muted)]">
                    {profile.role} · {profile.focus}
                  </p>
                </div>
                <div className="text-right text-[0.7rem] leading-snug text-[var(--color-ink-muted)]">
                  <p>{profile.email}</p>
                  <p>{profile.location}</p>
                </div>
              </div>

              <div className="mt-3">
                <p className="font-mono-label text-[0.6rem] font-bold text-[var(--accent-scanner)]">
                  Education
                </p>
                <ul className="mt-1.5 space-y-2 sm:space-y-1">
                  {experienceEntries.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-0.5 text-xs leading-snug sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                    >
                      <span className="font-medium text-[var(--color-ink)]">{item.title}</span>
                      <span className="text-[0.68rem] text-[var(--color-ink-muted)] sm:shrink-0">
                        {item.organization}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 border-t border-[var(--color-ink)]/14 pt-2.5">
                <p className="font-mono-label text-[0.6rem] font-bold text-[var(--accent-scanner)]">
                  Selected Repositories (GitHub)
                </p>
                <ul className="mt-1.5 space-y-1">
                  {featuredProjects.map((p) => (
                    <li key={p.slug} className="text-xs leading-snug text-[var(--color-ink)]">
                      <span className="font-semibold">{p.name}</span>
                      {p.languages[0] && (
                        <span className="ml-2 font-mono text-[0.64rem] text-[var(--color-ink-subtle)]">
                          ({p.languages[0].name} {p.languages[0].percent}%)
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Brushed aluminum optical scan carriage rail + LED light bar */}
            <div
              ref={scanBarRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[5] flex -translate-y-1/2 flex-col items-center"
              style={{ willChange: 'top, opacity' }}
            >
              <div
                className="h-[3px] w-full"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(160,168,182,0.5) 0%, #dce3ec 25%, #f4f7fb 50%, #dce3ec 75%, rgba(160,168,182,0.5) 100%)',
                }}
              />
              <div
                className="h-1.5 w-full"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(53,196,230,0.45) 0%, #e9fbff 20%, #ffffff 50%, #e9fbff 80%, rgba(53,196,230,0.45) 100%)',
                  boxShadow:
                    '0 0 18px 6px rgba(53,196,230,0.75), 0 8px 28px 2px rgba(29,111,138,0.45)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Download resume action */}
        <div className="mt-4 flex flex-col items-center justify-center gap-2">
          <button
            type="button"
            disabled={resumeStatus === 'checking'}
            onClick={() => void handleDownload()}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--color-ink)] bg-[var(--color-paper)] px-6 py-2.5 text-[length:var(--fs-xs)] font-bold text-[var(--color-ink)] shadow-[0_4px_0_var(--color-ink)] transition-transform duration-100 active:translate-y-[4px] active:shadow-none disabled:cursor-wait disabled:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2"
          >
            {resumeStatus === 'checking' ? 'Checking PDF…' : 'Download resume (PDF)'}
          </button>
          {resumeStatus === 'missing' && (
            <p
              role="status"
              className="font-mono-label text-[0.62rem] text-[#f4f1ea]/90"
            >
              PDF file not yet uploaded at public/images/resume.pdf
            </p>
          )}
        </div>
      </div>

      {/* Full-scene free-dragging stickers confined strictly to Home 06 */}
      <FreeStickerLayer stickers={SCANNER_STICKERS} zClassName="z-[20]" />

      <Toast message={toast} />
    </section>
  );
}
