import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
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

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <HomePage />,
    },
    {
      path: '/work',
      element: (
        <Suspense fallback={<RouteFallback />}>
          <WorkPage />
        </Suspense>
      ),
    },
    {
      path: '/about',
      element: (
        <Suspense fallback={<RouteFallback />}>
          <AboutPage />
        </Suspense>
      ),
    },
    {
      path: '/contact',
      element: (
        <Suspense fallback={<RouteFallback />}>
          <ContactPage />
        </Suspense>
      ),
    },
    {
      path: '/projects/:slug',
      element: (
        <Suspense fallback={<RouteFallback />}>
          <ProjectDetailPage />
        </Suspense>
      ),
    },
    {
      path: '*',
      element: (
        <Suspense fallback={<RouteFallback />}>
          <NotFoundPage />
        </Suspense>
      ),
    },
  ],
  {
    future: {
      v7_relativeSplatPath: true,
    },
  },
);

export function AppRouter() {
  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}
