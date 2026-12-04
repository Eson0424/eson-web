export default defineNuxtRouteMiddleware((to) => {
  const kind = to.path.startsWith('/admin/work')
    ? 'project'
    : to.path.startsWith('/admin/lab')
      ? 'lab'
      : to.path.startsWith('/admin/writing')
        ? 'writing'
        : to.path.startsWith('/admin/experience')
          ? 'experience'
          : undefined

  return navigateTo(
    {
      path: '/admin/content-source',
      query: kind ? { kind } : undefined,
    },
    { replace: true },
  )
})
