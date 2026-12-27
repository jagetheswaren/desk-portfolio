import { profile } from '@/data/profile';

/**
 * Scene 1 — Mail paper arrives (placeholder layout for Phase 0; animated in Phase 2).
 */
export function MailPaperScene() {
  return (
    <section
      id="scene-mail-paper"
      aria-label="Scene 1: Mail paper arrival"
      className="relative flex min-h-screen w-full items-center justify-center bg-[var(--color-paper-warm)] px-6 py-24"
    >
      <div className="paper-sheet flex aspect-[3/4] w-[78vw] max-w-[420px] -rotate-2 flex-col justify-between p-8">
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Scene 01 · Mail Paper
        </p>
        <div>
          <p className="font-display text-2xl font-bold text-[var(--color-ink)]">
            {profile.name}
          </p>
          <p className="font-mono-label mt-2 text-[var(--text-xs)] text-[var(--color-ink-muted)]">
            {profile.role} · {profile.focus}
          </p>
        </div>
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Phase 2 target
        </p>
      </div>
    </section>
  );
}
