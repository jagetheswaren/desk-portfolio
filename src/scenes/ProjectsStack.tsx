/**
 * Scene 4 — Projects folder stack (Phase 0 scaffold; built in Phase 4).
 */
export function ProjectsStackScene() {
  return (
    <section
      id="scene-projects"
      aria-label="Scene 4: Projects"
      className="relative flex min-h-screen w-full items-center justify-center bg-[var(--color-mat-blue-deep)] px-6 py-24"
    >
      <div className="w-full max-w-2xl border border-[var(--color-mat-grid-major)] bg-[var(--color-manila)] p-8 text-[var(--color-ink)] shadow-[var(--shadow-paper-mid)] -rotate-1 sm:p-12">
        <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-muted)]">
          Scene 04 · Projects Stack
        </p>
        <h2 className="font-display mt-3 text-[var(--text-2xl)] font-black">
          Selected Repositories
        </h2>
        <p className="mt-3 text-[var(--text-base)] text-[var(--color-ink-muted)]">
          Populated from the GitHub API in Phase 4 via <code>scripts/fetch-projects.mjs</code>.
        </p>
      </div>
    </section>
  );
}
