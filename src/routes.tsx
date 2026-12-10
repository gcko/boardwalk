import type { RouteObject } from 'react-router'
import { AppLayout } from './components/AppLayout'

// Only added to `routes` when running `npm run dev`, so a production build
// leaves the demo page out and the friendly 404 page answers instead.
const devRoutes: RouteObject[] = [
  { path: '/dev/game-shell', lazy: () => import('./pages/GameShellDemoPage') },
]

export const routes: RouteObject[] = [
  { path: '/', lazy: () => import('./pages/HomePage') },
  { path: '/games/:slug', lazy: () => import('./pages/GamePage') },
  ...(import.meta.env.DEV ? devRoutes : []),
  { path: '*', lazy: () => import('./pages/NotFoundPage') },
]

function Loading() {
  return <p role="status">Getting the arcade ready...</p>
}

// In react-router 8 the loading fallback belongs to a route, not to
// RouterProvider. A pathless parent route shows it while the first page loads,
// and its layout adds the header and settings that every page shares.
export const appRoutes: RouteObject[] = [
  { HydrateFallback: Loading, Component: AppLayout, children: routes },
]
