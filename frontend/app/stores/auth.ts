import { defineStore } from 'pinia'
import type { AuthUser } from '~/services/auth.service'

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'anonymous'

/**
 * Admin 认证状态。
 * Access Token 只保存在内存（Pinia state），页面刷新后通过 HttpOnly refresh cookie 恢复；
 * 任何 token 都不写入 localStorage / sessionStorage / cookie（前端侧）。
 */
export const useAuthStore = defineStore('auth', () => {
  const auth = useAuthService()

  const user = ref<AuthUser | null>(null)
  const accessToken = ref<string | null>(null)
  const status = ref<AuthStatus>('idle')
  const errorCode = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(user.value && accessToken.value))

  function reset() {
    user.value = null
    accessToken.value = null
    errorCode.value = null
    status.value = 'anonymous'
  }

  async function login(email: string, password: string) {
    status.value = 'loading'
    errorCode.value = null

    try {
      const session = await auth.login(email, password)

      accessToken.value = session.accessToken
      user.value = session.user
      status.value = 'authenticated'

      return true
    } catch (error) {
      const code = (error as { data?: { error?: { code?: string } } })?.data?.error?.code

      reset()
      errorCode.value = code ?? 'INTERNAL_ERROR'

      return false
    }
  }

  /**
   * 进行中的 restore Promise：并发调用方共享同一个结果，避免 `status === 'loading'`
   * 时直接返回当前 `isAuthenticated` 而误判为未登录。
   * 声明在 setup 闭包内 → 每个 store 实例独立（SSR 下不跨请求共享）。
   */
  let pendingRestore: Promise<boolean> | null = null

  /** 恢复会话：SSR/CSR 都通过 HttpOnly cookie 换新的 access token */
  async function restore(): Promise<boolean> {
    if (pendingRestore) {
      return await pendingRestore
    }

    // 没有进行中的 restore 但状态是 loading（例如 login 正在进行）：保持原有语义。
    if (status.value === 'loading') {
      return isAuthenticated.value
    }

    const promise = (async () => {
      status.value = 'loading'

      const session = await auth.refresh()

      if (!session) {
        reset()
        return false
      }

      accessToken.value = session.accessToken
      user.value = session.user
      status.value = 'authenticated'

      return true
    })()

    pendingRestore = promise

    try {
      return await promise
    } finally {
      pendingRestore = null
    }
  }

  /** 401 时重新确认身份（例如 access token 过期） */
  async function ensureFresh() {
    if (!accessToken.value) {
      return restore()
    }

    const current = await auth.me(accessToken.value)

    if (current) {
      user.value = current
      status.value = 'authenticated'
      return true
    }

    return restore()
  }

  async function logout() {
    await auth.logout()
    reset()
  }

  return {
    user,
    accessToken,
    status,
    errorCode,
    isAuthenticated,
    login,
    restore,
    ensureFresh,
    logout,
    reset,
  }
})
