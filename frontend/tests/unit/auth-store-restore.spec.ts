import { computed, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// R-22：管理员会话恢复竞态 —— 并发 restore() 必须共享同一个进行中的 Promise。

const refresh = vi.fn()
const login = vi.fn()
const me = vi.fn()
const logout = vi.fn()

const session = {
  accessToken: 'fresh-token',
  expiresIn: 900,
  user: { id: 'u1', email: 'admin@example.com', role: 'ADMIN' },
}

function stubGlobals() {
  vi.stubGlobal('ref', ref)
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('useAuthService', () => ({ login, refresh, me, logout }))
}

stubGlobals()

const { useAuthStore } = await import('~/stores/auth')

beforeEach(() => {
  setActivePinia(createPinia())
  refresh.mockReset()
  login.mockReset()
  me.mockReset()
  logout.mockReset()
  stubGlobals()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('auth store restore', () => {
  it('shares one in-flight refresh between concurrent callers', async () => {
    let release: (value: typeof session) => void = () => {}

    refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = resolve as (value: typeof session) => void
        }),
    )

    const store = useAuthStore()

    const first = store.restore()
    const second = store.restore()

    // 第二个调用方不能再用「当前 isAuthenticated」提前判定为未登录。
    expect(refresh).toHaveBeenCalledTimes(1)

    release(session)

    await expect(first).resolves.toBe(true)
    await expect(second).resolves.toBe(true)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(store.status).toBe('authenticated')
    expect(store.accessToken).toBe('fresh-token')
    expect(store.isAuthenticated).toBe(true)
  })

  it('shares a failed restore between concurrent callers', async () => {
    let release: (value: null) => void = () => {}

    refresh.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = resolve as (value: null) => void
        }),
    )

    const store = useAuthStore()

    const first = store.restore()
    const second = store.restore()

    release(null)

    await expect(first).resolves.toBe(false)
    await expect(second).resolves.toBe(false)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(store.status).toBe('anonymous')
    expect(store.isAuthenticated).toBe(false)
  })

  it('clears the pending promise so a later restore starts a new refresh', async () => {
    refresh.mockResolvedValue(session)

    const store = useAuthStore()

    await expect(store.restore()).resolves.toBe(true)
    await expect(store.restore()).resolves.toBe(true)

    expect(refresh).toHaveBeenCalledTimes(2)
  })

  it('keeps the previous behaviour while a login is loading and no restore is in flight', async () => {
    login.mockImplementation(() => new Promise(() => {}))

    const store = useAuthStore()

    const pendingLogin = store.login('admin@example.com', 'secret')
    expect(store.status).toBe('loading')

    await expect(store.restore()).resolves.toBe(false)
    expect(refresh).not.toHaveBeenCalled()

    void pendingLogin
  })
})
