import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaService } from '../../prisma/prisma.service.js'
import { AdminReferenceService } from './admin-reference.service.js'

/**
 * R-19：Admin 引用数据（categories / tags）的 Prisma 访问已下沉到 Service。
 * 这里锁定查询参数与响应结构，避免 Controller 再次内联数据库访问时悄悄改变契约。
 */

function createHarness(
  overrides: { categories?: unknown[]; tags?: unknown[] } = {},
) {
  const prisma = {
    category: { findMany: vi.fn().mockResolvedValue(overrides.categories ?? []) },
    tag: { findMany: vi.fn().mockResolvedValue(overrides.tags ?? []) },
  }

  return { prisma, service: new AdminReferenceService(prisma as unknown as PrismaService) }
}

describe('AdminReferenceService.listCategories', () => {
  let harness: ReturnType<typeof createHarness>

  beforeEach(() => {
    harness = createHarness({
      categories: [
        {
          id: 'c1',
          slug: 'frontend',
          sortOrder: 1,
          translations: [
            { locale: 'en-US', name: 'Frontend' },
            { locale: 'zh-CN', name: '前端' },
          ],
        },
      ],
    })
  })

  it('reads categories with translations ordered by sortOrder then slug', async () => {
    await harness.service.listCategories()

    expect(harness.prisma.category.findMany).toHaveBeenCalledWith({
      include: { translations: true },
      orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
    })
  })

  it('prefers the default locale name and reports translation status', async () => {
    const [category] = await harness.service.listCategories()

    expect(category).toEqual({
      id: 'c1',
      slug: 'frontend',
      name: '前端',
      translationStatus: { 'zh-CN': true, 'en-US': true },
    })
  })
})

describe('AdminReferenceService.listTags', () => {
  it('falls back to the first translation when the default locale is missing', async () => {
    const harness = createHarness({
      tags: [{ id: 't1', slug: 'vue', translations: [{ locale: 'en-US', name: 'Vue' }] }],
    })

    const [tag] = await harness.service.listTags()

    expect(harness.prisma.tag.findMany).toHaveBeenCalledWith({
      include: { translations: true },
      orderBy: { slug: 'asc' },
    })
    expect(tag).toEqual({
      id: 't1',
      slug: 'vue',
      name: 'Vue',
      translationStatus: { 'zh-CN': false, 'en-US': true },
    })
  })

  it('falls back to the slug when there is no translation at all', async () => {
    const harness = createHarness({
      tags: [{ id: 't2', slug: 'orphan', translations: [] }],
    })

    const [tag] = await harness.service.listTags()

    expect(tag).toEqual({
      id: 't2',
      slug: 'orphan',
      name: 'orphan',
      translationStatus: { 'zh-CN': false, 'en-US': false },
    })
  })
})
