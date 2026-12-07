import type { RouteObject } from 'react-router'

export const routes: RouteObject[] = [
  { path: '/', lazy: () => import('./pages/HomePage') },
  { path: '/games/:slug', lazy: () => import('./pages/GamePage') },
  { path: '*', lazy: () => import('./pages/NotFoundPage') },
]

function Loading() {
  return <p role="status">Getting the arcade ready...</p>
}

// In react-router 8 the loading fallback belongs to a route, not to
// RouterProvider. A pathless parent route shows it while the first page loads.
export const appRoutes: RouteObject[] = [{ HydrateFallback: Loading, children: routes }]
