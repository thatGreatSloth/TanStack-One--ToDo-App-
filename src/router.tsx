import { createRouter } from '@tanstack/react-router'

// Import the generated route tree
//Initially shows an error but when project is run, it works fine coz the file is generated at that time
import { routeTree } from './routeTree.gen'

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},

    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  })

  return router
}
