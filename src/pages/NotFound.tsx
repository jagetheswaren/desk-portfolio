import { Link } from 'react-router-dom';
import { SoundToggle } from '@/components/SoundToggle';

export function NotFoundPage() {
  return (
    <main className="cutting-mat-surface flex min-h-screen items-center justify-center px-6">
      <SoundToggle />
      <div className="paper-sheet relative max-w-md -rotate-1 border border-[var(--color-ink)]/18 p-10 text-center shadow-[var(--shadow-paper-high)]">
        <div
          aria-hidden="true"
          className="mx-auto -mt-14 mb-8 h-6 w-20 rotate-2 bg-[var(--color-tape)] shadow-[0_2px_4px_rgba(11,11,15,0.16)]"
        />
        <p className="font-mono-label text-[length:var(--fs-xs)] font-bold text-[var(--accent-contact)]">
          File Not Found · 404
        </p>
        <h1 className="font-display mt-3 text-4xl font-black text-[var(--color-ink)]">
          Misplaced folder
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
          That page isn&rsquo;t lying on this desk. Head back to the main stack to browse projects.
        </p>
        <Link
          to="/"
          className="font-mono-label mt-7 inline-block border border-[var(--color-ink)] bg-[var(--color-manila)] px-5 py-2.5 text-[length:var(--fs-xs)] font-bold text-[var(--color-ink)] shadow-[0_4px_0_var(--color-ink)] transition-transform active:translate-y-[4px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2"
        >
          ← Return to desk
        </Link>
      </div>
    </main>
  );
}
