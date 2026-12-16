import { describe, expect, it } from 'vitest'
import { AppError } from '../../common/errors/app-error.js'
import type { ContentQueryDto } from '../../common/dto/content-query.dto.js'
import { KnowledgeContentService } from './knowledge-content.service.js'

function query(overrides: Partial<ContentQueryDto> = {}): ContentQueryDto {
  const pageSize = overrides.pageSize ?? 100
  const page = overrides.page ?? 1
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...overrides,
  } as ContentQueryDto
}

describe('KnowledgeContentService', () => {
  const service = new KnowledgeContentService()

  it('exposes the generated version and read-only source metadata', () => {
    const meta = service.getMeta()

    expect(meta.contentVersion).toMatch(/^[a-f0-9]{16}$/)
    expect(meta.mode).toBe('read-only')
    expect(meta.canonicalSource).toBe('ESON-Knowledge-Base/content')
    expect(meta.sourceCommit).toBeTruthy()
  })

  it('reads article status from the Knowledge Base snapshot', () => {
    const result = service.listAdmin({ kind: 'writing', page: 1, pageSize: 100 })

    expect(result.meta.total).toBe(10)
    expect(result.data).toHaveLength(10)
    expect(new Set(result.data.map((item) => item.locale))).toEqual(
      new Set(['zh-CN', 'en-US']),
    )
    expect(result.data.every((item) => item.status === 'published')).toBe(true)
  })

  it('returns only published public articles through the public content API', async () => {
    const result = await service.publicList('writing', query(), 'zh-CN')

    expect(result.meta.total).toBe(5)
    expect(result.data).toHaveLength(5)
    expect(result.data[0]).toMatchObject({
      slug: 'why-i-built-eson-web',
      author: null,
    })
  })

  it('returns Knowledge Base article detail including migrated Markdown', async () => {
    const detail = (await service.publicFind(
      'writing',
      'why-i-built-eson-web',
      'zh-CN',
    )) as Record<string, unknown>

    expect(detail.title).toBe('为什么开始做 Eson_web')
    expect(detail.content).toContain('## 大纲')
    expect(detail.seoDescription).toContain('Eson_web')
  })

  it('uses the current six-entry experience timeline', async () => {
    const result = await service.publicList('experience', query(), 'zh-CN')

    expect(result.meta.total).toBe(6)
    expect((result.data[0] as { role: string }).role).toBe('独立开发者')
  })

  it('rejects unknown content kinds', () => {
    expect(() => service.getAdminItem('unknown', 'id')).toThrowError(AppError)
  })

  it('filters public projects by ASCII category and tag slugs in both locales', async () => {
    const zh = await service.publicList('project', query({ category: 'platform' }), 'zh-CN')
    const en = await service.publicList('project', query({ category: 'platform' }), 'en-US')
    const tagged = await service.publicList('project', query({ tag: 'nuxt' }), 'zh-CN')

    expect(zh.meta.total).toBe(1)
    expect((zh.data[0] as { slug: string }).slug).toBe('eson-web')
    expect(en.meta.total).toBe(1)
    expect((en.data[0] as { slug: string }).slug).toBe('eson-web')
    expect(tagged.meta.total).toBe(1)
    expect((tagged.data[0] as { slug: string }).slug).toBe('eson-web')
  })

  it('derives public taxonomy slugs from the same snapshot as public content', () => {
    const zhCategories = service.publicCategories('zh-CN')
    const enCategories = service.publicCategories('en-US')
    const zhTags = service.publicTags('zh-CN')

    expect(zhCategories).toContainEqual(
      expect.objectContaining({ slug: 'platform', name: '平台', locale: 'zh-CN' }),
    )
    expect(enCategories).toContainEqual(
      expect.objectContaining({ slug: 'platform', name: 'Platform', locale: 'en-US' }),
    )
    expect(zhTags).toContainEqual(
      expect.objectContaining({ slug: 'nuxt', name: 'Nuxt', locale: 'zh-CN' }),
    )
  })
})
