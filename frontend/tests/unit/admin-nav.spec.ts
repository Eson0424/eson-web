import { describe, expect, it } from 'vitest'
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  ADMIN_PLACEHOLDER_ROUTES,
  adminBreadcrumbs,
  isAdminNavItemActive,
} from '../../app/utils/admin-nav'

// Phase 4-A：Admin 导航与路由占位契约。
// R-19：旧 Admin 内容 CRUD（writing / work / lab / experience）已下线，导航不再包含它们。

const APPROVED_ROUTES = [
  '/admin',
  '/admin/media',
  '/admin/messages',
  '/admin/content-source',
  '/admin/settings',
]

describe('admin navigation', () => {
  it('covers every approved admin route exactly once', () => {
    const routes = ADMIN_NAV_ITEMS.map((item) => item.to)

    expect(routes).toEqual(APPROVED_ROUTES)
    expect(new Set(routes).size).toBe(routes.length)
    expect(new Set(ADMIN_NAV_ITEMS.map((item) => item.key)).size).toBe(ADMIN_NAV_ITEMS.length)
  })

  it('no longer links to the retired legacy content routes', () => {
    const routes = ADMIN_NAV_ITEMS.map((item) => item.to)

    for (const retired of ['/admin/writing', '/admin/work', '/admin/lab', '/admin/experience']) {
      expect(routes).not.toContain(retired)
    }
  })

  it('has no placeholder routes after the admin console rollout', () => {
    expect(ADMIN_PLACEHOLDER_ROUTES).toEqual([])
  })

  it('matches the dashboard only on the exact route', () => {
    const dashboard = ADMIN_NAV_ITEMS[0]!

    expect(isAdminNavItemActive('/admin', dashboard)).toBe(true)
    expect(isAdminNavItemActive('/admin/media', dashboard)).toBe(false)
  })

  it('keeps the module entry active on nested routes', () => {
    const contentSource = ADMIN_NAV_ITEMS.find((item) => item.to === '/admin/content-source')!

    expect(isAdminNavItemActive('/admin/content-source', contentSource)).toBe(true)
    expect(isAdminNavItemActive('/admin/content-source/writing', contentSource)).toBe(true)
    expect(isAdminNavItemActive('/admin/messages', contentSource)).toBe(false)
  })

  it('groups every navigation item exactly once', () => {
    const grouped = ADMIN_NAV_GROUPS.flatMap((group) => group.items)

    expect(grouped).toEqual(ADMIN_NAV_ITEMS.map((item) => item.key))
    expect(new Set(grouped).size).toBe(grouped.length)
  })

  it('builds breadcrumbs for list and editor routes', () => {
    expect(adminBreadcrumbs('/admin/media')).toEqual([
      { labelKey: 'admin.nav.dashboard', to: '/admin' },
      { labelKey: 'admin.nav.media', to: '/admin/media' },
    ])
    expect(adminBreadcrumbs('/admin/messages/new').at(-1)?.labelKey).toBe('admin.header.new')
    expect(adminBreadcrumbs('/admin/media/123/edit').at(-1)?.labelKey).toBe('admin.header.edit')
  })
})
