/**
 * Scene 6 — Flatbed resume scanner (Phase 0 scaffold; built in Phase 5).
 */
export function ScannerScene() {
  return (
    <section
      id="scene-scanner"
      aria-label="Scene 6: Resume scanner"
      className="cutting-mat-surface relative flex min-h-screen w-full items-center justify-center px-6 py-24"
    >
      <div className="paper-sheet w-full max-w-xl p-8 sm:p-12">
        <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--accent-scanner)]">
          Scene 06 · Resume Scanner
        </p>
        <h2 className="font-display mt-2 text-[length:var(--fs-2xl)] font-black text-[var(--color-ink)]">
          Resume
        </h2>
        <p className="mt-3 text-[length:var(--fs-base)] text-[var(--color-ink-muted)]">
          Flatbed scanner sweep and PDF download built in Phase 5 once <code>public/images/resume.pdf</code> is provided.
        </p>
      </div>
    </section>
  );
}
