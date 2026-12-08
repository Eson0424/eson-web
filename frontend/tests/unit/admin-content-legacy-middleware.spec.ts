import { describe, expect, it, vi } from 'vitest'

vi.stubGlobal('defineNuxtRouteMiddleware', (middleware: unknown) => middleware)

const { default: middleware } = await import('../../app/middleware/admin-content-legacy')

describe('legacy admin content middleware', () => {
  it.each([
    ['/admin/work', 'project'],
    ['/admin/work/eson-web/edit', 'project'],
    ['/admin/lab', 'lab'],
    ['/admin/writing/why-i-built-eson-web/edit', 'writing'],
    ['/admin/experience', 'experience'],
  ])('allows %s while keeping the legacy %s surface explicit', (path) => {
    expect(middleware({ path } as never, {} as never)).toBeUndefined()
  })
})
