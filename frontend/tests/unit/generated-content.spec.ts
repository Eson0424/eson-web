import { describe, expect, it } from 'vitest'
import {
  CONTENT_GENERATED_META,
  WEBSITE_CONTENT,
} from '../../app/data/content.generated'

const LOCALES = ['zh-CN', 'en-US'] as const
const EXPECTED_PROJECT_SLUGS = [
  'forgeos-personal-workbench',
  'eson-web',
  'amazon-ai',
  'amazon-us-marketplace',
]
const EXPECTED_LAB_SLUGS = ['comfyui-aigc-workflow']
const EXPECTED_WRITING_SLUGS = [
  'why-i-built-eson-web',
  'from-frontend-to-product-builder',
  'why-i-built-amazon-ai',
  'from-image-generation-to-workflow',
  'how-eson-web-went-live',
]

describe('Knowledge Base generated website content', () => {
  it('records a reproducible content version', () => {
    expect(CONTENT_GENERATED_META.contentVersion).toMatch(/^[a-f0-9]{16}$/)
    expect(CONTENT_GENERATED_META.schemaVersion).toBe('1.0.0')
    expect(CONTENT_GENERATED_META.source).toBe('ESON-Knowledge-Base/content')
  })

  it('ships the approved bilingual public collections', () => {
    for (const locale of LOCALES) {
      const content = WEBSITE_CONTENT[locale]

      expect(content.projects.map((item) => item.slug)).toEqual(EXPECTED_PROJECT_SLUGS)
      expect(content.projects.filter((item) => item.featured).map((item) => item.slug)).toEqual(
        EXPECTED_PROJECT_SLUGS,
      )
      expect(content.labs.map((item) => item.slug)).toEqual(EXPECTED_LAB_SLUGS)
      expect(content.writing.map((item) => item.slug)).toEqual(EXPECTED_WRITING_SLUGS)
      expect(content.experiences).toHaveLength(6)
    }
  })

  it('uses the latest confirmed experience timeline without exposing verification notes', () => {
    for (const locale of LOCALES) {
      const [independent, weiting] = WEBSITE_CONTENT[locale].experiences

      expect(independent?.slug).toBe('experience-independent-2026')
      expect(independent?.period).toMatch(/^2026\.09/)
      expect(independent?.current).toBe(true)
      expect(weiting?.slug).toBe('experience-weiting-2025')
      expect(weiting?.period).toBe('2025.07 — 2026.09')
      expect(JSON.stringify(WEBSITE_CONTENT[locale].experiences).toLowerCase()).not.toContain(
        'to_verify',
      )
    }
  })

  it('preserves migrated article bodies with grouped Markdown lists', () => {
    for (const locale of LOCALES) {
      const article = WEBSITE_CONTENT[locale].writing[0]
      const list = article?.content.find((block) => block.kind === 'list')

      expect(article?.title, locale).toBeTruthy()
      expect(list?.items.length, locale).toBeGreaterThan(1)
    }
  })

  it('provides complete public SEO, media alternates and stable ids', () => {
    for (const locale of LOCALES) {
      const content = WEBSITE_CONTENT[locale]
      const records = [...content.projects, ...content.labs, ...content.writing]
      const ids = [
        ...records.map((item) => item.id),
        ...content.experiences.map((item) => item.id),
      ]

      expect(new Set(ids).size).toBe(ids.length)

      for (const item of records) {
        expect(item.seoTitle?.trim(), `${locale}: ${item.id}`).toBeTruthy()
        expect(item.seoDescription?.trim(), `${locale}: ${item.id}`).toBeTruthy()

        if (item.cover) {
          expect(item.cover.src).toMatch(/^https:\/\//)
          expect(item.cover.alt.trim(), `${locale}: ${item.id}`).toBeTruthy()
        }
      }
    }
  })

  it('contains only the confirmed public email channel', () => {
    for (const locale of LOCALES) {
      expect(WEBSITE_CONTENT[locale].home.contact.socials).toEqual([
        {
          label: 'Email',
          href: 'mailto:jikang0424@163.com',
        },
      ])
    }
  })
})
