/** Admin 导航配置（纯数据，便于测试与复用） */
export interface AdminNavItem {
  key: string
  to: string
  icon: string
  countKey?: 'writings' | 'projects' | 'media' | 'messages' | 'labs'
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { key: 'dashboard', to: '/admin', icon: 'dashboard' },
  { key: 'writing', to: '/admin/writing', icon: 'article', countKey: 'writings' },
  { key: 'work', to: '/admin/work', icon: 'project', countKey: 'projects' },
  { key: 'lab', to: '/admin/lab', icon: 'lab', countKey: 'labs' },
  { key: 'media', to: '/admin/media', icon: 'media', countKey: 'media' },
  { key: 'messages', to: '/admin/messages', icon: 'inbox', countKey: 'messages' },
  { key: 'contentSource', to: '/admin/content-source', icon: 'logo' },
  { key: 'settings', to: '/admin/settings', icon: 'settings' },
]

export const ADMIN_NAV_GROUPS = [
  { key: 'overview', items: ['dashboard'] },
  { key: 'content', items: ['writing', 'work', 'lab', 'media'] },
  { key: 'operations', items: ['messages', 'contentSource'] },
  { key: 'system', items: ['settings'] },
] as const

/** 当前已进入正式界面的路由；空数组表示没有占位模块。 */
export const ADMIN_PLACEHOLDER_ROUTES: string[] = []

export function isAdminNavItemActive(currentPath: string, item: AdminNavItem): boolean {
  if (item.to === '/admin') {
    return currentPath === '/admin'
  }

  return currentPath === item.to || currentPath.startsWith(`${item.to}/`)
}

export interface AdminBreadcrumb {
  labelKey: 'admin.nav.dashboard' | 'admin.nav.writing' | 'admin.nav.work' | 'admin.nav.lab' | 'admin.nav.media' | 'admin.nav.messages' | 'admin.nav.contentSource' | 'admin.nav.settings' | 'admin.header.new' | 'admin.header.edit'
  to?: string
}

export function adminBreadcrumbs(path: string): AdminBreadcrumb[] {
  const item = ADMIN_NAV_ITEMS.find((entry) => isAdminNavItemActive(path, entry))
  const crumbs: AdminBreadcrumb[] = []

  if (path !== '/admin') {
    crumbs.push({ labelKey: 'admin.nav.dashboard', to: '/admin' })
  }

  if (!item) {
    return crumbs
  }

  crumbs.push({ labelKey: `admin.nav.${item.key}` as AdminBreadcrumb['labelKey'], to: item.to })

  if (path.endsWith('/new')) {
    crumbs.push({ labelKey: 'admin.header.new' })
  } else if (/\/[^/]+\/edit$/.test(path)) {
    crumbs.push({ labelKey: 'admin.header.edit' })
  }

  return crumbs
}
