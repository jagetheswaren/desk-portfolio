import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const WORD = 'LOADING DESK...';
const SESSION_KEY = 'jk-desk-loaded';

/**
 * Scene 0 — Plain tactile paper-strip loader with typewriter text.
 * Runs briefly once per tab session while fonts & hero imagery initialize,
 * then slides smoothly off-screen like pulling a receipt strip.
 * Completely skipped under prefers-reduced-motion.
 */
export function LoaderScene() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [leaving, setLeaving] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    if (!visible || reducedMotion) return;

    let cancelled = false;
    let charTimer: number | undefined;
    let exitTimer: number | undefined;
    let hideTimer: number | undefined;

    const tickType = (idx: number) => {
      if (cancelled) return;
      setTypedCount(idx);
      if (idx < WORD.length) {
        charTimer = window.setTimeout(() => tickType(idx + 1), 36);
      }
    };
    tickType(1);

    // Wait for fonts, capped tight so typewriter reads cleanly without delaying LCP
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const minDisplay = new Promise<void>((r) => window.setTimeout(r, 280));
    const maxCap = new Promise<void>((r) => window.setTimeout(r, 620));

    Promise.race([Promise.all([fontsReady, minDisplay]), maxCap]).then(() => {
      if (cancelled) return;
      setTypedCount(WORD.length);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
      exitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setLeaving(true);
        hideTimer = window.setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 420);
      }, 120);
    });

    return () => {
      cancelled = true;
      if (charTimer) window.clearTimeout(charTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [visible, reducedMotion]);

  if (!visible || reducedMotion) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      style={{
        transform: leaving ? 'translateY(-102%)' : 'translateY(0%)',
        opacity: leaving ? 0 : 1,
        transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
      }}
      className="fixed inset-0 z-[var(--z-loader)] flex items-center justify-center bg-[var(--color-paper-warm)] px-6"
    >
      <div className="paper-sheet -rotate-1 border border-[var(--color-ink)]/18 px-7 py-4 shadow-[var(--shadow-paper-mid)]">
        <span className="font-mono-label block min-w-[17ch] text-[length:var(--fs-xs)] font-bold tracking-[0.2em] text-[var(--color-ink)]">
          {WORD.slice(0, typedCount)}
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-[0.55ch] translate-y-[0.14em] bg-[var(--color-ink)]"
          />
        </span>
      </div>
    </div>
  );
}
