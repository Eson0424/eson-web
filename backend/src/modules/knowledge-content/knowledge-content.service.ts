import { Injectable } from '@nestjs/common'
import type { ContentQueryDto } from '../../common/dto/content-query.dto.js'
import { DEFAULT_LOCALE, type SupportedLocale } from '../../common/constants/locale.js'
import { notFound, validationError } from '../../common/errors/app-error.js'
import type { PaginatedPayload } from '../../common/types/api-response.js'
import {
  KNOWLEDGE_CONTENT_META,
  KNOWLEDGE_DOCUMENTS,
} from '../../content/knowledge-content.generated.js'
import type { KnowledgeContentQueryDto } from './dto/knowledge-content-query.dto.js'

export const KNOWLEDGE_KINDS = [
  'brand',
  'profile',
  'project',
  'service',
  'technology',
  'lab',
  'writing',
  'experience',
  'page',
] as const
export const KNOWLEDGE_STATUSES = ['draft', 'published', 'archived'] as const
export const KNOWLEDGE_VISIBILITIES = ['public', 'internal', 'restricted'] as const

export type KnowledgeKind = (typeof KNOWLEDGE_KINDS)[number]
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number]
export type KnowledgeVisibility = (typeof KNOWLEDGE_VISIBILITIES)[number]

interface KnowledgeItem extends Record<string, unknown> {
  id: string
  slug?: string
  status: KnowledgeStatus
  visibility: KnowledgeVisibility
  updatedAt: string
}

interface KnowledgeDocument {
  file: string
  kind: KnowledgeKind
  locale: SupportedLocale
  items: KnowledgeItem[]
}

interface KnowledgeRecord extends KnowledgeItem {
  kind: KnowledgeKind
  locale: SupportedLocale
  file: string
}

const DOCUMENTS = KNOWLEDGE_DOCUMENTS as unknown as KnowledgeDocument[]
const RECORDS: KnowledgeRecord[] = DOCUMENTS.flatMap((document) =>
  document.items.map((item) => ({
    ...item,
    kind: document.kind,
    locale: document.locale,
    file: document.file,
  })),
)

/** 同一内容在不同 locale 下的记录（用于跨语言 slug 解析与 locale 回退） */
const RECORDS_BY_ITEM = new Map<string, KnowledgeRecord[]>()

for (const record of RECORDS) {
  const key = `${record.kind}:${record.id}`

  RECORDS_BY_ITEM.set(key, [...(RECORDS_BY_ITEM.get(key) ?? []), record])
}

function recordsForItem(item: KnowledgeRecord): KnowledgeRecord[] {
  return RECORDS_BY_ITEM.get(`${item.kind}:${item.id}`) ?? [item]
}

function variantLabels(record: KnowledgeRecord, field: 'category' | 'tag'): string[] {
  if (field === 'category') {
    return [
      ...stringArray(record, 'categories'),
      ...(text(record, 'category') ? [text(record, 'category')] : []),
    ]
  }

  return [...stringArray(record, 'tags'), ...stringArray(record, 'technologies')]
}

function isAsciiLabel(value: string): boolean {
  return /^[\x20-\x7E]+$/.test(value)
}

/**
 * 为当前记录的分类/标签解析稳定 slug：优先使用同一内容其它语言版本的
 * ASCII 标签（例如 zh-CN "平台" ↔ en-US "Platform" → "platform"），
 * 保证中文内容也能用文档约定的 ASCII slug 过滤。
 */
function labelsWithSlugs(
  record: KnowledgeRecord,
  field: 'category' | 'tag',
): Array<{ slug: string; label: string }> {
  const own = variantLabels(record, field)
  const variants = recordsForItem(record).map((variant) => variantLabels(variant, field))

  return own
    .map((label, index) => {
      const candidates = variants.map((labels) => labels[index]).filter((value): value is string => Boolean(value))
      const slugSource = candidates.find(isAsciiLabel) ?? label
      const slug = slugify(slugSource)

      return { slug, label }
    })
    .filter((entry) => entry.slug.length > 0)
}

function slugSet(record: KnowledgeRecord, field: 'category' | 'tag'): Set<string> {
  const slugs = new Set<string>()

  for (const variant of recordsForItem(record)) {
    for (const label of variantLabels(variant, field)) {
      const slug = slugify(label)

      if (slug) {
        slugs.add(slug)
      }
    }
  }

  for (const { slug } of labelsWithSlugs(record, field)) {
    slugs.add(slug)
  }

  return slugs
}

function isPublic(item: KnowledgeItem) {
  return item.status === 'published' && item.visibility === 'public'
}

function text(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}

function stringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key]
  return Array.isArray(value) ? value.map(String).filter(Boolean) : []
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u3400-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function publicRecords(kind: KnowledgeKind, locale: SupportedLocale): KnowledgeRecord[] {
  const candidates = RECORDS.filter(
    (item) =>
      item.kind === kind &&
      (item.locale === locale || item.locale === DEFAULT_LOCALE) &&
      isPublic(item),
  )
  const selected = new Map<string, KnowledgeRecord>()

  // 同一 id：目标语言且公开优先；否则回退 zh-CN 且公开；两者都不公开则整条不出现。
  for (const item of candidates) {
    if (item.locale === locale) {
      selected.set(item.id, item)
    } else if (!selected.has(item.id)) {
      selected.set(item.id, item)
    }
  }

  return [...selected.values()]
}

function pickPublicRecord(kind: KnowledgeKind, slug: string, locale: SupportedLocale) {
  return publicRecords(kind, locale).find((item) => item.slug === slug || item.id === slug)
}

function estimateReadingTime(content: string) {
  const meaningful = content.replace(/\s+/g, '')
  return Math.max(1, Math.ceil(meaningful.length / 500))
}

@Injectable()
export class KnowledgeContentService {
  getMeta() {
    return {
      ...KNOWLEDGE_CONTENT_META,
      mode: 'read-only',
      canonicalSource: 'ESON-Knowledge-Base/content',
    }
  }

  getDashboardCounts() {
    const localized = RECORDS.filter((item) => item.locale === DEFAULT_LOCALE)
    const count = (kind: KnowledgeKind) => localized.filter((item) => item.kind === kind)
    const statusCounts = (kind: KnowledgeKind) => {
      const items = count(kind)
      return {
        published: items.filter((item) => item.status === 'published').length,
        draft: items.filter((item) => item.status === 'draft').length,
        archived: items.filter((item) => item.status === 'archived').length,
      }
    }
    return {
      works: statusCounts('project'),
      labs: statusCounts('lab'),
      writings: statusCounts('writing'),
      experiences: { total: count('experience').length },
      services: statusCounts('service'),
      profile: statusCounts('profile'),
      technology: count('technology').length,
    }
  }

  listAdmin(query: KnowledgeContentQueryDto) {
    const search = query.search?.toLowerCase()
    const filtered = RECORDS.filter((item) => {
      if (query.kind && item.kind !== query.kind) return false
      if (query.locale && item.locale !== query.locale) return false
      if (query.status && item.status !== query.status) return false
      if (query.visibility && item.visibility !== query.visibility) return false
      if (!search) return true
      return [
        item.id,
        item.slug,
        item.title,
        item.name,
        item.subtitle,
        item.summary,
        item.excerpt,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search))
    }).sort(
      (a, b) =>
        a.kind.localeCompare(b.kind) ||
        a.locale.localeCompare(b.locale) ||
        Number(a.order ?? 0) - Number(b.order ?? 0) ||
        a.id.localeCompare(b.id),
    )

    const total = filtered.length
    const start = (query.page - 1) * query.pageSize
    const data = filtered.slice(start, start + query.pageSize).map((item) =>
      this.toAdminSummary(item),
    )
    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    }
  }

  getAdminItem(kind: string, id: string, locale?: SupportedLocale) {
    if (!KNOWLEDGE_KINDS.includes(kind as KnowledgeKind)) {
      throw validationError(`Unknown content kind: ${kind}`)
    }
    const matches = RECORDS.filter(
      (item) =>
        item.kind === kind &&
        item.id === id &&
        (!locale || item.locale === locale),
    )
    if (matches.length === 0) throw notFound('Knowledge content not found')
    return matches.map((item) => ({
      ...item,
      label: this.label(item),
      contentLength: text(item, 'content').length,
      source: {
        kind: item.kind,
        locale: item.locale,
        file: item.file,
      },
    }))
  }

  /** Public 分类列表：与 Public 内容读取同一快照，slug 可直接用于 ?category= 过滤 */
  publicCategories(locale: SupportedLocale) {
    return this.publicTaxonomy('category', locale)
  }

  /** Public 标签列表：与 Public 内容读取同一快照，slug 可直接用于 ?tag= 过滤 */
  publicTags(locale: SupportedLocale) {
    return this.publicTaxonomy('tag', locale)
  }

  private publicTaxonomy(field: 'category' | 'tag', locale: SupportedLocale) {
    const kinds: KnowledgeKind[] = ['project', 'lab', 'writing']
    const entries = new Map<string, { slug: string; name: string; locale: SupportedLocale }>()

    for (const kind of kinds) {
      for (const item of publicRecords(kind, locale)) {
        for (const { slug, label } of labelsWithSlugs(item, field)) {
          const current = entries.get(slug)

          if (!current) {
            entries.set(slug, { slug, name: label, locale: item.locale })
          } else if (current.locale !== locale && item.locale === locale) {
            entries.set(slug, { slug, name: label, locale: item.locale })
          }
        }
      }
    }

    return [...entries.values()]
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((entry) => ({
        id: entry.slug,
        slug: entry.slug,
        name: entry.name,
        locale: entry.locale,
        localeFallback: false,
      }))
  }

  async publicList(
    kind: KnowledgeKind,
    query: ContentQueryDto,
    locale: SupportedLocale,
  ): Promise<PaginatedPayload<unknown>> {
    let items = publicRecords(kind, locale)

    if (query.featured === 'true' || query.featured === 'false') {
      const featured = query.featured === 'true'
      items = items.filter((item) => Boolean(item.featured) === featured)
    }
    if (query.category) {
      const category = slugify(query.category)
      items = items.filter((item) => slugSet(item, 'category').has(category))
    }
    if (query.tag) {
      const tag = slugify(query.tag)
      items = items.filter((item) => slugSet(item, 'tag').has(tag))
    }

    const sort = query.sort ?? (kind === 'writing' ? 'publishedAt' : 'sortOrder')
    const direction = (query.order ?? (kind === 'writing' ? 'desc' : 'asc')) === 'asc' ? 1 : -1
    const dateValue = (item: KnowledgeRecord, keys: string[]): number => {
      for (const key of keys) {
        const parsed = Date.parse(String(item[key] ?? ''))

        if (!Number.isNaN(parsed)) {
          return parsed
        }
      }

      return 0
    }

    items.sort((a, b) => {
      const tieBreak = a.id.localeCompare(b.id)

      if (sort === 'publishedAt') {
        return (dateValue(a, ['publishedAt']) - dateValue(b, ['publishedAt'])) * direction || tieBreak
      }
      if (sort === 'updatedAt') {
        return (dateValue(a, ['updatedAt']) - dateValue(b, ['updatedAt'])) * direction || tieBreak
      }
      if (sort === 'createdAt') {
        return (
          (dateValue(a, ['createdAt', 'updatedAt']) - dateValue(b, ['createdAt', 'updatedAt'])) * direction ||
          tieBreak
        )
      }
      return (Number(a.order ?? 0) - Number(b.order ?? 0)) * direction || tieBreak
    })

    const total = items.length
    return {
      data: items.slice(query.skip, query.skip + query.take).map((item) => this.toPublicSummary(kind, item, locale)),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    }
  }

  publicFind(kind: KnowledgeKind, slug: string, locale: SupportedLocale) {
    const item = pickPublicRecord(kind, slug, locale)
    if (!item) throw notFound(`${kind} not found`)
    return this.toPublicDetail(kind, item, locale)
  }

  private label(item: KnowledgeRecord) {
    return text(item, 'title') || text(item, 'name') || item.id
  }

  private toAdminSummary(item: KnowledgeRecord) {
    return {
      id: item.id,
      kind: item.kind,
      locale: item.locale,
      slug: item.slug ?? null,
      label: this.label(item),
      status: item.status,
      visibility: item.visibility,
      updatedAt: item.updatedAt,
      order: item.order ?? null,
      featured: Boolean(item.featured),
      summary: text(item, 'summary') || text(item, 'excerpt') || text(item, 'introduction'),
      confirmation: item.confirmation ?? null,
      file: item.file,
    }
  }

  private toPublicSummary(kind: KnowledgeKind, item: KnowledgeRecord, locale: SupportedLocale) {
    const base = {
      id: item.id,
      slug: item.slug ?? item.id,
      locale,
      localeFallback: item.locale !== locale,
      featured: Boolean(item.featured),
      subtitle: text(item, 'subtitle') || undefined,
      cover: item.cover ?? null,
      publishedAt: item.publishedAt ?? null,
    }

    if (kind === 'project' || kind === 'lab') {
      return {
        ...base,
        title: text(item, 'title'),
        summary: text(item, 'summary'),
        year: item.year ?? undefined,
        categories: stringArray(item, 'categories'),
        tags: stringArray(item, 'technologies'),
        startDate: item.startDate ?? undefined,
        endDate: item.endDate ?? null,
        githubUrl: item.githubUrl ?? undefined,
        demoUrl: item.demoUrl ?? undefined,
        projectUrl: item.projectUrl ?? undefined,
      }
    }

    if (kind === 'writing') {
      return {
        ...base,
        title: text(item, 'title'),
        excerpt: text(item, 'excerpt'),
        readingTime: estimateReadingTime(text(item, 'content')),
        author: null,
        categories: stringArray(item, 'categories').concat(
          text(item, 'category') ? [text(item, 'category')] : [],
        ),
        tags: stringArray(item, 'tags'),
      }
    }

    return {
      id: item.id,
      role: text(item, 'title'),
      company: text(item, 'organization') || undefined,
      employmentType: item.employmentType ?? undefined,
      location: item.location ?? undefined,
      startDate: item.startDate ?? undefined,
      endDate: item.endDate ?? null,
      isCurrent: Boolean(item.current),
      summary: text(item, 'summary'),
      content: null,
      locale,
      localeFallback: item.locale !== locale,
    }
  }

  private toPublicDetail(kind: KnowledgeKind, item: KnowledgeRecord, locale: SupportedLocale) {
    const summary = this.toPublicSummary(kind, item, locale)
    if (kind === 'experience') return summary
    return {
      ...summary,
      content: text(item, 'content') || null,
      seoTitle: text(item, 'seoTitle') || undefined,
      seoDescription: text(item, 'seoDescription') || undefined,
      gallery: [],
      ...(kind === 'project' || kind === 'lab'
        ? { projectStatus: text(item, 'projectStatus') || undefined }
        : {}),
    }
  }
}
