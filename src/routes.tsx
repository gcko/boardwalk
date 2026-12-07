import type { RouteObject } from 'react-router'

export const routes: RouteObject[] = [
  { path: '/', lazy: () => import('./pages/HomePage') },
  { path: '/games/:slug', lazy: () => import('./pages/GamePage') },
  { path: '*', lazy: () => import('./pages/NotFoundPage') },
]
