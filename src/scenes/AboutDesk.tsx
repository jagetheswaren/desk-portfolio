import { profile } from '@/data/profile';

/**
 * Scene 3 — About desk and lanyard ID card (Phase 0 scaffold; built in Phase 3).
 */
export function AboutDeskScene() {
  return (
    <section
      id="scene-about-desk"
      aria-label="Scene 3: About desk"
      className="cutting-mat-surface relative flex min-h-screen w-full items-center justify-center px-6 py-24"
    >
      <div className="paper-sheet w-full max-w-2xl rotate-[0.8deg] p-8 sm:p-12">
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Scene 03 · About Desk &amp; ID Card
        </p>
        <h2 className="font-display mt-3 text-[var(--text-2xl)] font-black text-[var(--color-ink)]">
          {profile.name}
        </h2>
        <p className="mt-4 max-w-prose text-[var(--text-base)] leading-relaxed text-[var(--color-ink-muted)]">
          {profile.aboutBody}
        </p>
        <p className="font-mono-label mt-6 text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
          Phase 3 target · Manila folder, desk props &amp; physics lanyard
        </p>
      </div>
    </section>
  );
}
