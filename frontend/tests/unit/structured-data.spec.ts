import { describe, expect, it } from 'vitest'
import {
  createBreadcrumbSchema,
  createCollectionPageSchema,
  createCreativeWorkSchema,
  createPersonSchema,
  createWebsiteSchema,
} from '../../app/utils/structured-data'

describe('structured data', () => {
  it('links the website and person entities to stable absolute ids', () => {
    const person = createPersonSchema({
      name: 'ESON',
      jobTitle: 'Digital product developer',
      url: 'https://esonji.cn/',
      email: 'mailto:hello@example.com',
    })
    const website = createWebsiteSchema({
      name: 'ESON',
      url: 'https://esonji.cn/',
      description: 'Portfolio',
      inLanguage: 'zh-CN',
    })

    expect(person['@id']).toBe('https://esonji.cn/#person')
    expect(person.email).toBe('hello@example.com')
    expect(website.publisher['@id']).toBe(person['@id'])
  })

  it('builds an ordered breadcrumb trail', () => {
    const schema = createBreadcrumbSchema('https://esonji.cn', [
      { name: 'Work', path: '/work' },
      { name: 'Eson_web', path: '/work/eson-web' },
    ])

    expect(schema.itemListElement.map((item) => item.position)).toEqual([1, 2])
    expect(schema.itemListElement[1]?.item).toBe('https://esonji.cn/work/eson-web')
  })

  it('keeps collection item order and count', () => {
    const schema = createCollectionPageSchema({
      name: 'Work',
      description: 'Selected work',
      url: 'https://esonji.cn/work',
      inLanguage: 'en-US',
      items: [
        { name: 'A', url: 'https://esonji.cn/work/a' },
        { name: 'B', url: 'https://esonji.cn/work/b' },
      ],
    })

    expect(schema.mainEntity.numberOfItems).toBe(2)
    expect(schema.mainEntity.itemListElement[1]?.name).toBe('B')
  })

  it('only emits optional work fields when data exists', () => {
    const schema = createCreativeWorkSchema({
      name: 'Case study',
      description: 'Description',
      url: 'https://esonji.cn/work/case-study',
      inLanguage: 'zh-CN',
      siteUrl: 'https://esonji.cn',
    })

    expect(schema).not.toHaveProperty('datePublished')
    expect(schema).not.toHaveProperty('image')
    expect(schema.author['@id']).toBe('https://esonji.cn/#person')
  })
})
