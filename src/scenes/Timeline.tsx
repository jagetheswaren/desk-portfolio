import { experienceEntries } from '@/data/experience';

/**
 * Scene 5 — Pinned paper timeline (Phase 0 scaffold; built in Phase 5).
 */
export function TimelineScene() {
  return (
    <section
      id="scene-timeline"
      aria-label="Scene 5: Experience and education timeline"
      className="relative flex min-h-screen w-full items-center justify-center bg-[var(--color-paper-warm)] px-6 py-24"
    >
      <div className="w-full max-w-2xl">
        <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-ink-subtle)]">
          Scene 05 · Pinned Timeline
        </p>
        <h2 className="font-display mt-2 text-[length:var(--fs-2xl)] font-black text-[var(--color-ink)]">
          Education &amp; Milestones
        </h2>
        <ul className="mt-8 space-y-4">
          {experienceEntries.map((entry) => (
            <li key={entry.id} className="paper-sheet p-5">
              <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--accent-timeline)]">
                {entry.date}
              </p>
              <p className="font-display mt-1 text-lg font-bold text-[var(--color-ink)]">
                {entry.title}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">{entry.organization}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
