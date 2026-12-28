import { lazy, Suspense } from 'react';
import { createBrowserRouter, Link, RouterProvider, useRouteError } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HomePage } from '@/pages/Home';

// Route-level code splitting keeps / initial JS lean while secondary routes load on demand
const WorkPage = lazy(() => import('@/pages/Work').then((m) => ({ default: m.WorkPage })));
const AboutPage = lazy(() => import('@/pages/About').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/Contact').then((m) => ({ default: m.ContactPage })));
const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetail').then((m) => ({ default: m.ProjectDetailPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFound').then((m) => ({ default: m.NotFoundPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f1ea] px-6 text-[#0b0b0f]">
      <span className="font-mono-label border border-[#0b0b0f]/20 px-4 py-2 text-xs">
        Opening sheet…
      </span>
    </div>
  );
}

function RouteErrorFallback() {
  const err = useRouteError();
  const detail = err instanceof Error ? err.message : 'Unexpected route error.';
  return (
    <main className="cutting-mat-surface flex min-h-screen items-center justify-center px-6">
      <div
        role="alert"
        className="paper-sheet max-w-md border border-[#0b0b0f]/20 p-9 text-center text-[#0b0b0f] shadow-[var(--shadow-paper-high)]"
      >
        <p className="font-mono-label text-[0.65rem] font-bold text-[#b23830]">
          Route Error
        </p>
        <h1 className="font-display mt-3 text-3xl font-black">Something slipped off the desk</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#2c2c34]">{detail}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            to="/"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[#0b0b0f] bg-[#0b0b0f] px-4 py-2 text-[0.64rem] font-semibold text-[#f4f1ea]"
          >
            ← Back to Desk
          </Link>
          <Link
            to="/work"
            className="font-mono-label inline-flex min-h-[44px] items-center border border-[#0b0b0f] bg-[#f4f1ea] px-4 py-2 text-[0.64rem] font-semibold text-[#0b0b0f]"
          >
            Work Archive
          </Link>
        </div>
      </div>
    </main>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/work',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <WorkPage />
      </Suspense>
    ),
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/about',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <AboutPage />
      </Suspense>
    ),
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/contact',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <ContactPage />
      </Suspense>
    ),
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '/projects/:slug',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <ProjectDetailPage />
      </Suspense>
    ),
    errorElement: <RouteErrorFallback />,
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <NotFoundPage />
      </Suspense>
    ),
    errorElement: <RouteErrorFallback />,
  },
]);

export function AppRouter() {
  return (
    <ErrorBoundary label="Application Error">
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
