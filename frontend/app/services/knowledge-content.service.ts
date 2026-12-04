export type KnowledgeKind =
  | 'brand'
  | 'profile'
  | 'project'
  | 'service'
  | 'technology'
  | 'lab'
  | 'writing'
  | 'experience'
  | 'page'

export type KnowledgeStatus = 'draft' | 'published' | 'archived'
export type KnowledgeVisibility = 'public' | 'internal' | 'restricted'

export interface KnowledgeContentMeta {
  schemaVersion: string
  contentVersion: string
  generatedAt: string
  source: string
  sourceCommit: string
  sourceDirty: boolean
  mode: 'read-only'
  canonicalSource: string
  counts: Record<string, number>
  publicCounts: Record<string, number>
}

export interface KnowledgeAdminItem {
  id: string
  kind: KnowledgeKind
  locale: 'zh-CN' | 'en-US'
  slug: string | null
  label: string
  status: KnowledgeStatus
  visibility: KnowledgeVisibility
  updatedAt: string
  order: number | null
  featured: boolean
  summary: string
  confirmation: string | null
  file: string
}

export interface KnowledgeAdminDetail extends Omit<KnowledgeAdminItem, 'summary'> {
  [key: string]: unknown
}

export interface KnowledgeAdminList {
  data: KnowledgeAdminItem[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export function useKnowledgeContentService() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase

  async function request<T>(path: string, token: string, query?: Record<string, unknown>): Promise<T> {
    const response = await $fetch<{ success: true; data: T }>(path, {
      baseURL,
      headers: { Authorization: `Bearer ${token}` },
      query,
      timeout: 10_000,
    })
    return response.data
  }

  async function list(
    token: string,
    query: {
      kind?: KnowledgeKind
      locale?: 'zh-CN' | 'en-US'
      status?: KnowledgeStatus
      visibility?: KnowledgeVisibility
      search?: string
      page?: number
      pageSize?: number
    },
  ): Promise<KnowledgeAdminList> {
    const response = await $fetch<{
      success: true
      data: KnowledgeAdminItem[]
      meta: KnowledgeAdminList['meta']
    }>('/admin/knowledge-content/items', {
      baseURL,
      headers: { Authorization: `Bearer ${token}` },
      query,
      timeout: 10_000,
    })
    return { data: response.data, meta: response.meta }
  }

  return {
    meta: (token: string) =>
      request<KnowledgeContentMeta>('/admin/knowledge-content/meta', token),
    list,
    detail: (token: string, kind: KnowledgeKind, id: string, locale: 'zh-CN' | 'en-US') =>
      request<KnowledgeAdminDetail[]>(
        `/admin/knowledge-content/items/${kind}/${encodeURIComponent(id)}`,
        token,
        { locale },
      ),
  }
}
