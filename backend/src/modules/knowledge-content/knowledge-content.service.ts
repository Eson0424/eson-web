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

function publicRecords(kind: KnowledgeKind, locale: SupportedLocale) {
  const requested = RECORDS.filter((item) => item.kind === kind && item.locale === locale)
  const ids = new Set(requested.map((item) => item.id))
  const fallback = RECORDS.filter(
    (item) =>
      item.kind === kind &&
      item.locale === DEFAULT_LOCALE &&
      !ids.has(item.id),
  )
  return [...requested, ...fallback].filter(isPublic)
}

function pickPublicRecord(kind: KnowledgeKind, slug: string, locale: SupportedLocale) {
  const requested = publicRecords(kind, locale).find(
    (item) => item.slug === slug || item.id === slug,
  )
  if (requested || locale === DEFAULT_LOCALE) return requested
  return publicRecords(kind, DEFAULT_LOCALE).find(
    (item) => item.slug === slug || item.id === slug,
  )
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
      items = items.filter((item) =>
        [...stringArray(item, 'categories'), text(item, 'category')]
          .map(slugify)
          .includes(category),
      )
    }
    if (query.tag) {
      const tag = slugify(query.tag)
      items = items.filter((item) =>
        [...stringArray(item, 'tags'), ...stringArray(item, 'technologies')]
          .map(slugify)
          .includes(tag),
      )
    }

    const sort = query.sort ?? (kind === 'writing' ? 'publishedAt' : 'sortOrder')
    const direction = (query.order ?? (kind === 'writing' ? 'desc' : 'asc')) === 'asc' ? 1 : -1
    items.sort((a, b) => {
      if (sort === 'publishedAt') {
        return (
          (Date.parse(String(a.publishedAt ?? '')) || 0) -
          (Date.parse(String(b.publishedAt ?? '')) || 0)
        ) * direction
      }
      if (sort === 'updatedAt') {
        return (
          (Date.parse(String(a.updatedAt ?? '')) || 0) -
          (Date.parse(String(b.updatedAt ?? '')) || 0)
        ) * direction
      }
      return (Number(a.order ?? 0) - Number(b.order ?? 0)) * direction || a.id.localeCompare(b.id)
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
