import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Skeleton from '../components/ui/Skeleton/Skeleton';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import RouteErrorBoundary from '../components/RouteErrorBoundary/RouteErrorBoundary';

/* Lazy-loaded public pages */
const Landing = lazy(() => import('../pages/Landing'));
const Login = lazy(() => import('../pages/Login'));
const Library = lazy(() => import('../pages/Library'));
const LibraryDetail = lazy(() => import('../pages/LibraryDetail'));
const Quiz = lazy(() => import('../pages/Quiz'));

/* Authenticated shell */
const AppShell = lazy(() => import('../components/layout/AppShell/AppShell'));

/* Protected pages */
const Check = lazy(() => import('../pages/Check'));
const CheckResult = lazy(() => import('../pages/CheckResult'));
const History = lazy(() => import('../pages/History'));

/** Fallback shown while a lazy route loads. */
function RouteFallback() {
  return (
    <div
      style={{
        padding: '2rem',
        maxWidth: '800px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
      aria-busy="true"
      aria-label="Loading page content"
    >
      <Skeleton variant="title" />
      <Skeleton variant="card" />
      <Skeleton variant="text" />
      <Skeleton variant="text" />
    </div>
  );
}

/** Wrap an element in Suspense with the route fallback. */
function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Component />
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', element: withSuspense(Landing) },
      { path: '/login', element: withSuspense(Login) },
      { path: '/library', element: withSuspense(Library) },
      { path: '/library/:slug', element: withSuspense(LibraryDetail) },
      { path: '/quiz', element: withSuspense(Quiz) },
      {
        element: <ProtectedRoute>{withSuspense(AppShell)}</ProtectedRoute>,
        children: [
          { path: '/check', element: withSuspense(Check) },
          { path: '/check/:id', element: withSuspense(CheckResult) },
          { path: '/history', element: withSuspense(History) },
        ],
      },
    ],
  },
]);

export default router;
