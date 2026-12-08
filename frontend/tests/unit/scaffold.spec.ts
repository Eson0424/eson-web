import { describe, expect, it } from 'vitest'
import enUS from '../../i18n/locales/en-US.json'
import zhCN from '../../i18n/locales/zh-CN.json'
import packageJson from '../../package.json'
import homePage from '../../app/pages/index.vue?raw'
import labIndexPage from '../../app/pages/lab/index.vue?raw'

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
  it('uses the Dark Aurora hero and reads work, experience and writing from local content', () => {
    expect(homePage).toContain('aurora-terminal')
    expect(homePage).toContain('TechTicker')
    expect(homePage).toContain("useWorkList()")
    expect(homePage).toContain("useExperienceList()")
    expect(homePage).toContain("useWritingList()")
    expect(homePage).toContain("t('home.featuredTitle')")
  })

  it('presents project evidence after the hero and links to the case study', () => {
    expect(homePage.indexOf('WorkCarousel')).toBeGreaterThan(homePage.indexOf('aurora-terminal'))
    expect(homePage).toContain('`/work/${item.slug}`')
  })

  it('keeps the approved home reading order', () => {
    const markers = [
      'aurora-terminal',
      'id="work"',
      'id="capabilities"',
      "t('home.currentDirectionEyebrow')",
      "t('home.recentExperience')",
      "t('home.technologyEyebrow')",
      "t('home.contactEyebrow')",
    ]
    const positions = markers.map((marker) => homePage.indexOf(marker))

    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })
})

describe('lab page structure', () => {
  it('keeps the index page in a single root element for client navigation', () => {
    expect(labIndexPage).toMatch(/<template>\s*<div>/)
  })
})
