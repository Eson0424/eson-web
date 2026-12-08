import { describe, expect, it } from 'vitest'
import {
  isActiveNavigationPath,
  PRIMARY_NAV_ITEMS,
} from '../../app/utils/site-navigation'

describe('primary site navigation', () => {
  it('keeps the five content sections in one shared order', () => {
    expect(PRIMARY_NAV_ITEMS.map((item) => item.to)).toEqual([
      '/work',
      '/about',
      '/experience',
      '/lab',
      '/writing',
    ])
  })

  it('does not give the auxiliary design system a primary navigation slot', () => {
    expect(PRIMARY_NAV_ITEMS.some((item) => item.to === '/design-system')).toBe(false)
  })

  it('marks nested detail routes as active', () => {
    expect(isActiveNavigationPath('/work/amazon-ai', '/work')).toBe(true)
    expect(isActiveNavigationPath('/writing', '/writing')).toBe(true)
    expect(isActiveNavigationPath('/design-system', '/work')).toBe(false)
  })
})
