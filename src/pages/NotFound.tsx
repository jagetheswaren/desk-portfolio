import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="cutting-mat-surface flex min-h-screen items-center justify-center px-6">
      <div className="paper-sheet max-w-md -rotate-1 p-10 text-center">
        <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-ink-subtle)]">
          File Not Found · 404
        </p>
        <h1 className="font-display mt-3 text-4xl font-black text-[var(--color-ink)]">
          Misplaced folder
        </h1>
        <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
          That page is not on the desk.
        </p>
        <Link
          to="/"
          className="font-mono-label mt-6 inline-block border border-[var(--color-ink)] bg-[var(--color-paper-warm)] px-4 py-2 text-[length:var(--fs-xs)] text-[var(--color-ink)] shadow-[var(--shadow-paper-low)]"
        >
          Return to desk
        </Link>
      </div>
    </main>
  );
}
