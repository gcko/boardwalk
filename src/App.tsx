import { createBrowserRouter, RouterProvider } from 'react-router'
import { routes } from './routes'

function Loading() {
  return <p role="status">Getting the arcade ready...</p>
}

// In react-router 8 the fallback belongs to a route, not to RouterProvider.
// A pathless parent route holds it while the first page module loads.
const router = createBrowserRouter([{ HydrateFallback: Loading, children: routes }])

function App() {
  return <RouterProvider router={router} />
}

export default App
