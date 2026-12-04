import { describe, expect, it, vi } from 'vitest'

const navigateTo = vi.fn((target: unknown, options: unknown) => ({ target, options }))

vi.stubGlobal('defineNuxtRouteMiddleware', (middleware: unknown) => middleware)
vi.stubGlobal('navigateTo', navigateTo)

const { default: middleware } = await import('../../app/middleware/admin-content-legacy')

describe('legacy admin content middleware', () => {
  it.each([
    ['/admin/work', 'project'],
    ['/admin/work/eson-web/edit', 'project'],
    ['/admin/lab', 'lab'],
    ['/admin/writing/why-i-built-eson-web/edit', 'writing'],
    ['/admin/experience', 'experience'],
  ])('redirects %s to the unified %s view', (path, kind) => {
    middleware({ path } as never, {} as never)

    expect(navigateTo).toHaveBeenLastCalledWith(
      { path: '/admin/content-source', query: { kind } },
      { replace: true },
    )
  })
})
