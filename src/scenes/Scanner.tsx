import { useEffect, useRef, useState, type ChangeEvent } from 'react';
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
    flyFrom: { x: 150, y: 0 },
    flyDelay: 0.1,
    flyDuration: 0.68,
    width: 152,
    rotate: 9,
  },
  {
    sticker: STICKER_CATALOG.fps60,
    anchor: { xPct: 0.09, yPct: 0.50 },
    flyFrom: { x: -140, y: 16 },
    flyDelay: 0.18,
    flyDuration: 0.68,
    width: 126,
    rotate: -8,
  },
  {
    sticker: STICKER_CATALOG.debugMode,
    anchor: { xPct: 0.10, yPct: 0.84 },
    flyFrom: { x: -140, y: 60 },
    flyDelay: 0.24,
    flyDuration: 0.68,
    width: 138,
    rotate: 6,
  },
];

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB client-side guard

interface PdfInspection {
  fileName: string;
  sizeBytes: number;
  pdfVersion: string;
  estimatedPages: number;
  title: string | null;
  previewUrl: string;
  source: 'bundled' | 'upload';
}

function parsePdfBytes(buf: ArrayBuffer, fileName: string, previewUrl: string, source: 'bundled' | 'upload'): PdfInspection | null {
  const bytes = new Uint8Array(buf);
  // Strict %PDF- magic header verification
  if (bytes.length < 8 || bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46 || bytes[4] !== 0x2d) {
    return null;
  }
  const text = new TextDecoder('latin1').decode(bytes);
  const verMatch = text.match(/%PDF-(\d\.\d)/);
  const pageMatches = text.match(/\/Type\s*\/Page\b(?!s)/g);
  const titleMatch = text.match(/\/Title\s*\(([^)]{1,120})\)/);
  return {
    fileName,
    sizeBytes: bytes.byteLength,
    pdfVersion: verMatch ? `PDF ${verMatch[1]}` : 'PDF',
    estimatedPages: Math.max(1, pageMatches?.length ?? 1),
    title: titleMatch?.[1]?.replace(/\\[()\\]/g, '').trim() || null,
    previewUrl,
    source,
  };
}

/**
 * Scene 6 — Flatbed resume scanner lying on the blue cutting mat.
 * - Features the real bundled A4 resume PDF at /images/resume.pdf (downloadable & previewable).
 * - Includes a private, 100% client-side PDF inspector/upload zone: validates MIME, %PDF- header,
 *   and 5 MB limit, extracts real version/page-count/title metadata locally with zero network upload.
 */
export function ScannerScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scanBarRef = useRef<HTMLDivElement | null>(null);
  const resumeMaskRef = useRef<HTMLDivElement | null>(null);
  const ledRef = useRef<HTMLSpanElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const playedRef = useRef(false);

  const [toast, setToast] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'ready' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspection, setInspection] = useState<PdfInspection | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const reducedMotion = useReducedMotion();
  const { play } = useAudio();
  const playRef = useRef(play);
  playRef.current = play;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  // Cleanup blob URLs created for private client-side uploads
  useEffect(() => {
    return () => {
      if (inspection?.source === 'upload') URL.revokeObjectURL(inspection.previewUrl);
    };
  }, [inspection]);

  // Verify bundled /images/resume.pdf metadata cleanly (HEAD + light parse when previewing/downloading)
  const inspectBundled = async () => {
    playRef.current('scanner');
    setStatus('scanning');
    setErrorMsg(null);
    try {
      const res = await fetch(profile.resumePath);
      const ct = res.headers.get('content-type') ?? '';
      if (!res.ok || !ct.includes('pdf')) {
        setStatus('error');
        setErrorMsg('Resume PDF not found at public/images/resume.pdf.');
        return;
      }
      const buf = await res.arrayBuffer();
      const parsed = parsePdfBytes(buf, 'Jagetheswaren-K-Resume.pdf', profile.resumePath, 'bundled');
      if (!parsed) {
        setStatus('error');
        setErrorMsg('Bundled file is not a valid PDF document.');
        return;
      }
      if (inspection?.source === 'upload') URL.revokeObjectURL(inspection.previewUrl);
      setInspection(parsed);
      setStatus('ready');
      setShowPreview(true);
    } catch {
      setStatus('error');
      setErrorMsg('Could not read resume PDF. Please try downloading directly.');
    }
  };

  const handleDownload = async () => {
    playRef.current('click');
    setErrorMsg(null);
    try {
      const res = await fetch(profile.resumePath, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      if (!res.ok || !contentType.includes('pdf')) {
        setErrorMsg('Resume PDF not uploaded yet (public/images/resume.pdf).');
        showToast('Resume PDF not available');
        return;
      }
      const a = document.createElement('a');
      a.href = profile.resumePath;
      a.download = 'Jagetheswaren-K-Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Downloading Jagetheswaren-K-Resume.pdf');
    } catch {
      setErrorMsg('Could not access resume PDF.');
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setStatus('error');
      setErrorMsg('Only PDF files (.pdf) are supported.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setStatus('error');
      setErrorMsg('PDF exceeds the 5 MB client-side inspection limit.');
      return;
    }
    setStatus('scanning');
    playRef.current('scanner');
    const buf = await file.arrayBuffer();
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/pdf' }));
    const parsed = parsePdfBytes(buf, file.name, url, 'upload');
    if (!parsed) {
      URL.revokeObjectURL(url);
      setStatus('error');
      setErrorMsg('Invalid PDF header — file is corrupted or not a real PDF.');
      return;
    }
    setInspection(parsed);
    setStatus('ready');
    setShowPreview(true);
    showToast('Inspected locally — never uploaded');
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
            end: '+=130%',
            pin: true,
            scrub: 0.9,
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
            gsap.to(bar, {
              top: '100%',
              duration: 1.4,
              ease: 'power2.inOut',
              onComplete: () => {
                gsap.to(bar, { opacity: 0, duration: 0.25 });
              },
            });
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

  const eduEntries = experienceEntries.filter((e) => e.category === 'education');
  const internships = experienceEntries.filter((e) => e.category === 'internship');
  const resumeProjects = projects.filter((p) => p.tier === 'featured').slice(0, 4);

  return (
    <section
      ref={sectionRef}
      id="scene-scanner"
      aria-label="Flatbed resume scanner"
      className="cutting-mat-surface relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-20 md:h-screen md:items-start md:pt-20 md:pb-8"
    >
      <div className="relative z-[22] flex w-full max-w-3xl flex-col items-center">
        {/* Quiet top label + direct download bypass for recruiters */}
        <div className="mb-3.5 flex w-full flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="font-mono-label text-[length:var(--fs-xs)] font-bold" style={{ color: 'rgba(244, 241, 234, 0.85)' }}>
              06 · Resume Scanner
            </p>
            <h2 className="font-display mt-1 text-[clamp(1.75rem,3vw,2.4rem)] font-black text-[var(--color-paper)]">
              Scan &amp; Download
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void inspectBundled()}
              className="font-mono-label inline-flex min-h-[40px] cursor-pointer items-center border border-[var(--color-paper)]/55 bg-[#0f131b]/80 px-3 py-1.5 text-[0.62rem] font-semibold text-[var(--color-paper)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] md:min-h-0"
            >
              Inspect PDF
            </button>
            <button
              type="button"
              onClick={() => void handleDownload()}
              className="font-mono-label inline-flex min-h-[40px] cursor-pointer items-center border border-[var(--color-paper)] bg-[var(--color-paper)] px-3 py-1.5 text-[0.62rem] font-bold text-[var(--color-ink)] transition-colors hover:bg-[#f7e37e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] md:min-h-0"
            >
              Direct PDF ↓
            </button>
          </div>
        </div>

        {/* Industrial flatbed scanner body */}
        <div className="relative w-full rounded-md border-2 border-[#0b0b0f] bg-[#1e222b] p-3.5 shadow-[0_28px_60px_rgba(6,10,24,0.52)] sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-3 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2.5">
              <span
                ref={ledRef}
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#35c4e6]"
              />
              <span className="font-mono-label text-[0.62rem] text-[#f4f1ea]/80">
                {status === 'scanning' ? 'SCANNING DOCUMENT…' : status === 'ready' ? 'VERIFIED PDF · READY' : 'FLATBED · A4 OPTICAL SCAN'}
              </span>
            </div>
            <span className="font-mono-label hidden text-[0.58rem] text-[#f4f1ea]/72 sm:inline-block">
              VECTOR A4 · 1 PAGE
            </span>
          </div>

          {/* Glass platen bed */}
          <div className="relative overflow-hidden border border-[#0b0b0f] bg-[#0f131b] p-3 sm:p-3.5">
            <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-white/25" />

            <div
              ref={resumeMaskRef}
              className="paper-sheet relative z-[2] mx-auto w-full max-w-[590px] border-b-2 border-[#c8c2b4] p-5 text-[var(--color-ink)] shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:px-6 sm:py-5"
              style={{ willChange: 'clip-path' }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[var(--color-ink)] pb-2.5">
                <div>
                  <h3 className="font-display text-2xl font-black leading-none text-[var(--color-ink)]">
                    {profile.name}
                  </h3>
                  <p className="font-mono-label mt-1 text-[0.6rem] text-[var(--color-ink-muted)]">
                    {profile.role} · {profile.focus} · Expected 2029
                  </p>
                </div>
                <div className="text-right text-[0.68rem] leading-snug text-[var(--color-ink-muted)]">
                  <p>{profile.email}</p>
                  <p>github.com/{profile.githubUsername}</p>
                </div>
              </div>

              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="font-mono-label text-[0.56rem] font-bold text-[var(--accent-scanner)]">
                    Education
                  </p>
                  <ul className="mt-1 space-y-1">
                    {eduEntries.map((item) => (
                      <li key={item.id} className="text-[0.68rem] leading-snug">
                        <span className="font-semibold text-[var(--color-ink)]">{item.organization}</span>
                        <span className="block text-[0.62rem] text-[var(--color-ink-muted)]">{item.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-mono-label text-[0.56rem] font-bold text-[var(--accent-scanner)]">
                    Internships
                  </p>
                  <ul className="mt-1 space-y-1">
                    {internships.map((item) => (
                      <li key={item.id} className="text-[0.68rem] leading-snug">
                        <span className="font-semibold text-[var(--color-ink)]">{item.title}</span>
                        <span className="block text-[0.62rem] text-[var(--color-ink-muted)]">{item.organization}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="font-mono-label mt-2 text-[0.56rem] font-bold text-[var(--accent-scanner)]">
                    Featured Projects
                  </p>
                  <p className="mt-0.5 text-[0.66rem] leading-snug text-[var(--color-ink)]">
                    {resumeProjects.map((p) => p.name).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 border-t border-[var(--color-ink)]/14 pt-2 flex flex-wrap items-center justify-between gap-2 text-[0.62rem] text-[var(--color-ink-muted)]">
                <span>Skills: C, C++, Java, Python, TypeScript, React, Node.js, Three.js, MongoDB, SQL</span>
                <a
                  href={profile.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-label font-semibold text-[var(--accent-scanner)] underline underline-offset-2"
                >
                  LeetCode ↗
                </a>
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

        {/* Actions: View Resume, Download real PDF, + Local private PDF inspector upload */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void inspectBundled()}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--color-paper)]/75 bg-[#0f131b]/88 px-4 py-2.5 text-[0.64rem] font-bold text-[var(--color-paper)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            View Resume
          </button>

          <button
            type="button"
            onClick={() => void handleDownload()}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--color-ink)] bg-[var(--color-paper)] px-5 py-2.5 text-[length:var(--fs-xs)] font-bold text-[var(--color-ink)] shadow-[0_4px_0_var(--color-ink)] transition-transform duration-100 active:translate-y-[4px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            Download Resume (PDF)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => void handleFileUpload(e)}
            className="sr-only"
            aria-label="Inspect a local PDF privately in browser"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="font-mono-label inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--color-paper)]/60 bg-[#0f131b]/82 px-4 py-2.5 text-[0.64rem] font-semibold text-[var(--color-paper)] transition-colors hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            Inspect Local PDF (Private)
          </button>
        </div>

        {errorMsg && (
          <p role="alert" className="font-mono-label mt-2.5 border border-[#ff9a92]/60 bg-[#3a1210]/90 px-3 py-1.5 text-[0.62rem] text-[#ffe1de]">
            {errorMsg}
          </p>
        )}

        {inspection && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border border-[var(--color-paper)]/25 bg-[#0f131b]/88 px-4 py-2 text-[0.6rem] text-[var(--color-paper)]/90 font-mono-label">
            <span>{inspection.fileName}</span>
            <span>{inspection.pdfVersion}</span>
            <span>{inspection.estimatedPages} page{inspection.estimatedPages > 1 ? 's' : ''}</span>
            <span>{(inspection.sizeBytes / 1024).toFixed(1)} KB</span>
            <span>{inspection.source === 'upload' ? 'LOCAL ONLY' : 'VERIFIED'}</span>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="cursor-pointer text-[#a9d565] underline underline-offset-2"
            >
              {showPreview ? 'Hide Preview' : 'Preview PDF'}
            </button>
          </div>
        )}
      </div>

      {/* Inline modal preview for bundled or privately uploaded PDF */}
      {showPreview && inspection && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`PDF preview: ${inspection.fileName}`}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm sm:p-8"
        >
          <div className="flex h-[86vh] w-full max-w-4xl flex-col border border-white/25 bg-[#11131a] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-white/15 px-4 py-3 text-[#f4f1ea]">
              <div className="min-w-0">
                <p className="font-mono-label truncate text-xs font-bold">{inspection.fileName}</p>
                <p className="font-mono-label text-[0.58rem] text-[#f4f1ea]/70">
                  {inspection.pdfVersion} · {inspection.estimatedPages} page · {(inspection.sizeBytes / 1024).toFixed(1)} KB
                  {inspection.source === 'upload' ? ' · Processed privately in browser (not uploaded)' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="font-mono-label min-h-[36px] shrink-0 cursor-pointer border border-white/40 px-3 text-xs font-bold text-[#f4f1ea] hover:bg-white hover:text-[#11131a]"
              >
                Close ✕
              </button>
            </div>
            <object
              data={inspection.previewUrl}
              type="application/pdf"
              className="h-full w-full bg-white"
              aria-label={inspection.fileName}
            >
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-[#111]">
                <p className="text-sm font-medium">Inline PDF preview is unavailable in this browser.</p>
                <a
                  href={inspection.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-label border border-[#111] bg-[#111] px-4 py-2 text-xs font-bold text-white"
                >
                  Open PDF in new tab ↗
                </a>
              </div>
            </object>
          </div>
        </div>
      )}

      {/* Full-scene free-dragging stickers confined strictly to Home 06 */}
      <FreeStickerLayer stickers={SCANNER_STICKERS} zClassName="z-[20]" />

      <Toast message={toast} />
    </section>
  );
}
