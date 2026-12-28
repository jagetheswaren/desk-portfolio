import { Link } from 'react-router-dom';
import { RouteMeta } from '@/components/RouteMeta';
import { SectionNav } from '@/components/SectionNav';
import { SoundToggle } from '@/components/SoundToggle';

export function NotFoundPage() {
  return (
    <main className="cutting-mat-surface flex min-h-screen items-center justify-center px-6">
      <RouteMeta
        title="404 — Folder Not Found | Jagetheswaren K."
        description="The requested page could not be found on this desk portfolio."
        noIndex
      />
      <SectionNav tone="light" />
      <SoundToggle tone="light" />
      <div className="paper-sheet relative max-w-md -rotate-1 border border-[var(--color-ink)]/18 p-9 text-center shadow-[var(--shadow-paper-high)] sm:p-10">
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
          That page isn&rsquo;t lying on this desk. Jump straight to one of the active sheets below.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-manila)] px-4 py-2 text-[length:var(--fs-xs)] font-bold text-[var(--color-ink)] shadow-[0_3px_0_var(--color-ink)] transition-transform active:translate-y-[3px] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e] focus-visible:outline-offset-2"
          >
            ← Desk
          </Link>
          <Link
            to="/work"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-4 py-2 text-[length:var(--fs-xs)] font-semibold text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            Work
          </Link>
          <Link
            to="/about"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-4 py-2 text-[length:var(--fs-xs)] font-semibold text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            About
          </Link>
          <Link
            to="/contact"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-4 py-2 text-[length:var(--fs-xs)] font-semibold text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7e37e]"
          >
            Contact
          </Link>
        </div>
      </div>
    </main>
  );
}
