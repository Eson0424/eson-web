import type { PrismaClient } from '@prisma/client'
import { describe, expect, it, vi } from 'vitest'
import { importContent } from './content-import.js'
import type { ContentSeed } from './content/eson-content.js'

const SEED: ContentSeed = {
  slug: 'eson-web',
  status: 'PUBLISHED',
  featured: true,
  sortOrder: 1,
  categorySlugs: ['platform'],
  tagSlugs: ['nuxt'],
  translations: [{ locale: 'zh-CN', title: 'Eson_web', subtitle: '', content: 'body', seoTitle: 't', seoDescription: 'd' }],
}

function createPrisma(existing: { id: string; status: string; publishedAt: Date | null } | null) {
  return {
    work: {
      findUnique: vi.fn().mockResolvedValue(existing),
      create: vi.fn().mockResolvedValue({ id: 'work-1' }),
      update: vi.fn().mockResolvedValue({ id: 'work-1' }),
    },
    workTranslation: { upsert: vi.fn().mockResolvedValue({}) },
    workCategory: { upsert: vi.fn().mockResolvedValue({}) },
    workTag: { upsert: vi.fn().mockResolvedValue({}) },
  }
}

describe('importContent (content:import)', () => {
  it('does not write anything for an existing record in dry-run mode', async () => {
    const existing = { id: 'work-1', status: 'PUBLISHED', publishedAt: new Date('2026-01-01T00:00:00.000Z') }
    const prisma = createPrisma(existing)
    const stats = { created: 0, updated: 0 }

    await importContent(
      prisma as unknown as PrismaClient,
      'work',
      SEED,
      new Map([['platform', 'cat-1']]),
      new Map([['nuxt', 'tag-1']]),
      null,
      true,
      stats,
    )

    expect(stats).toEqual({ created: 0, updated: 1 })
    expect(prisma.work.update).not.toHaveBeenCalled()
    expect(prisma.work.create).not.toHaveBeenCalled()
    expect(prisma.workTranslation.upsert).not.toHaveBeenCalled()
    expect(prisma.workCategory.upsert).not.toHaveBeenCalled()
    expect(prisma.workTag.upsert).not.toHaveBeenCalled()
  })

  it('does not create a new record in dry-run mode', async () => {
    const prisma = createPrisma(null)
    const stats = { created: 0, updated: 0 }

    await importContent(
      prisma as unknown as PrismaClient,
      'work',
      SEED,
      new Map([['platform', 'cat-1']]),
      new Map([['nuxt', 'tag-1']]),
      null,
      true,
      stats,
    )

    expect(stats).toEqual({ created: 1, updated: 0 })
    expect(prisma.work.create).not.toHaveBeenCalled()
    expect(prisma.workTranslation.upsert).not.toHaveBeenCalled()
  })
})
