import { profile } from '@/data/profile';

/**
 * Scene 2 — Paper tear and hero (placeholder layout for Phase 0; animated in Phase 2).
 */
export function TearScene() {
  return (
    <section
      id="scene-tear-hero"
      aria-label="Scene 2: Hero"
      className="relative flex min-h-screen w-full flex-col justify-between bg-[var(--color-paper)] px-6 py-20 sm:px-12"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Scene 02 · Tear &amp; Hero
        </p>
        <p className="font-mono-label text-right text-[var(--text-xs)] text-[var(--color-ink-muted)]">
          {profile.focus}
        </p>
      </div>

      <div className="my-auto text-center">
        <h1 className="font-poster select-none text-[var(--text-poster)] leading-[0.88] text-[var(--color-ink)]">
          PORTFOLIO
        </h1>
        <p className="font-display mt-4 text-xl font-bold text-[var(--color-ink)]">
          {profile.name} — {profile.role}
        </p>
      </div>

      <div className="flex items-end justify-between border-t border-[var(--color-border-hairline)] pt-4">
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-muted)]">
          {profile.college}
        </p>
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Phase 2 target
        </p>
      </div>
    </section>
  );
}
