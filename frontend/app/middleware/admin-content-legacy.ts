/**
 * The legacy PostgreSQL content pages remain available for migration and
 * compatibility management. Their UI explicitly states that the public site
 * reads the Knowledge Base snapshot instead, so these routes must not be
 * redirected away from the requested management workflows.
 */
export default defineNuxtRouteMiddleware(() => {
  return
})
