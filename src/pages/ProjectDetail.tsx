import { Link, useParams } from 'react-router-dom';
import { projects } from '@/data/projects';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = projects.find((item) => item.slug === slug);

  return (
    <main className="cutting-mat-surface min-h-screen px-6 py-12 text-[var(--color-paper)]">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="font-mono-label inline-block border border-[var(--color-paper)] bg-[var(--color-ink)] px-3 py-1.5 text-[var(--text-xs)] text-[var(--color-paper)]"
        >
          ← Back to desk
        </Link>

        <section className="paper-sheet mt-8 p-8 sm:p-12">
          <p className="font-mono-label text-[var(--text-xs)] text-[var(--color-ink-subtle)]">
            Project Folder · {slug ?? 'untitled'}
          </p>
          <h1 className="font-display mt-3 text-[var(--text-2xl)] font-black text-[var(--color-ink)]">
            {project ? project.name : `Project: ${slug ?? 'pending fetch'}`}
          </h1>
          <p className="mt-4 max-w-prose text-[var(--text-base)] text-[var(--color-ink-muted)]">
            {project
              ? project.problem
              : 'Project data will be populated from GitHub in Phase 4 via scripts/fetch-projects.mjs.'}
          </p>
        </section>
      </div>
    </main>
  );
}
