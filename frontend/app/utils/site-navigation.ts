export const PRIMARY_NAV_ITEMS = [
  { key: 'work', to: '/work' },
  { key: 'about', to: '/about' },
  { key: 'experience', to: '/experience' },
  { key: 'lab', to: '/lab' },
  { key: 'writing', to: '/writing' },
] as const

export type PrimaryNavItem = (typeof PRIMARY_NAV_ITEMS)[number]

export function isActiveNavigationPath(path: string, target: string): boolean {
  return path === target || path.startsWith(`${target}/`)
}
