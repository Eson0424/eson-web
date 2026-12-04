import { beforeEach, describe, expect, it, vi } from 'vitest'

const navigateTo = vi.fn((target: string) => ({ target }))
const restore = vi.fn()
let authState = {
  status: 'idle',
  isAuthenticated: false,
  restore,
}

vi.stubGlobal('defineNuxtRouteMiddleware', (middleware: unknown) => middleware)
vi.stubGlobal('useAuthStore', () => authState)
vi.stubGlobal('navigateTo', navigateTo)

const { default: middleware } = await import('../../app/middleware/admin-auth')

describe('admin auth middleware', () => {
  beforeEach(() => {
    navigateTo.mockClear()
    restore.mockClear()
    authState = {
      status: 'idle',
      isAuthenticated: false,
      restore,
    }
  })

  it('does not probe refresh when the login route is opened anonymously', async () => {
    await middleware({ path: '/admin/login' } as never, {} as never)

    expect(restore).not.toHaveBeenCalled()
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('restores the session before redirecting a protected anonymous route', async () => {
    restore.mockImplementation(async () => {
      authState.status = 'anonymous'
      return false
    })

    await middleware({ path: '/admin/work' } as never, {} as never)

    expect(restore).toHaveBeenCalledOnce()
    expect(navigateTo).toHaveBeenCalledWith('/admin/login')
  })

  it('keeps an authenticated user out of the login page', async () => {
    authState.isAuthenticated = true

    await middleware({ path: '/admin/login' } as never, {} as never)

    expect(restore).not.toHaveBeenCalled()
    expect(navigateTo).toHaveBeenCalledWith('/admin')
  })
})
