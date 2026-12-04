/**
 * Admin 路由守卫（Phase 4-A）：
 * - 未登录访问 /admin/**
 * - 已登录访问 /admin/login
 * 认证状态来自后端（refresh cookie → /auth/me），前端不做权限判断。
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  const isLoginRoute = to.path === '/admin/login'

  // 登录页本身不需要探测 refresh cookie。没有会话时请求 refresh 只会产生
  // 预期内的 401 控制台噪声，也会增加一次无意义的后端往返。
  if (isLoginRoute) {
    if (auth.isAuthenticated) {
      return navigateTo('/admin')
    }

    return
  }

  if (auth.status === 'idle') {
    await auth.restore()
  }

  if (!auth.isAuthenticated) {
    return navigateTo('/admin/login')
  }
})
