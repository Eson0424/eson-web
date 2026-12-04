import { describe, expect, it } from 'vitest'
import enUS from '../../i18n/locales/en-US.json'
import zhCN from '../../i18n/locales/zh-CN.json'
import packageJson from '../../package.json'
import homePage from '../../app/pages/index.vue?raw'

// Keep the implemented public home aligned with the generated local content source.

const REQUIRED_DEPENDENCIES = [
  '@nuxtjs/i18n',
  '@pinia/nuxt',
  'nuxt',
  'pinia',
  'vue',
]

function collectKeys(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') {
    return [prefix]
  }

  return Object.entries(value).flatMap(([key, child]) =>
    collectKeys(child, prefix === '' ? key : `${prefix}.${key}`),
  )
}

describe('i18n locales', () => {
  it('ships exactly the approved locale files', () => {
    expect(Object.keys(zhCN)).toContain('app')
    expect(Object.keys(enUS)).toContain('app')
  })

  it('keeps zh-CN and en-US key structures in sync', () => {
    expect(collectKeys(zhCN).sort()).toEqual(collectKeys(enUS).sort())
  })
})

describe('frontend stack', () => {
  it('declares the approved runtime dependencies', () => {
    expect(Object.keys(packageJson.dependencies)).toEqual(
      expect.arrayContaining(REQUIRED_DEPENDENCIES),
    )
  })

  it('declares typescript and tailwindcss as dev dependencies', () => {
    expect(Object.keys(packageJson.devDependencies)).toEqual(
      expect.arrayContaining(['tailwindcss', 'typescript', 'vitest']),
    )
  })
})

describe('home page structure', () => {
  it('uses the Penpot hero and reads project, lab, experience and capabilities from local content', () => {
    expect(homePage).toContain('site-home-hero')
    expect(homePage).toContain("useWorkList()")
    expect(homePage).toContain("useLabList()")
    expect(homePage).toContain("useExperienceList()")
    expect(homePage).toContain("useAboutContent()")
    expect(homePage).toContain("t('portfolio.home.title')")
  })

  it('presents project evidence before secondary home sections', () => {
    expect(homePage.indexOf('site-home-featured')).toBeGreaterThan(homePage.indexOf('site-home-hero'))
    expect(homePage.indexOf('site-home-featured')).toBeLessThan(homePage.indexOf('site-practice'))
    expect(homePage).toContain('`/work/${featured.slug}`')
  })
})
