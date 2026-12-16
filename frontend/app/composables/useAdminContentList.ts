import type {
  AdminContentListMeta,
  AdminContentResource,
} from '~/services/admin-content.service'

/** `withFreshToken` 只需要 access token 与 restore 能力（真实实现是 useAuthStore） */
export interface AdminTokenSource {
  accessToken: string | null
  restore: () => Promise<boolean>
}

/**
 * 并发 401 只触发一次 refresh：按 auth store 实例缓存进行中的 restore Promise，
 * 多个同时 401 的请求共享同一个结果（WeakMap 避免 SSR 跨请求共享）。
 */
const pendingRestores = new WeakMap<AdminTokenSource, Promise<boolean>>()

function isUnauthorized(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false
  }

  const candidate = error as {
    statusCode?: number
    status?: number
    response?: { status?: number }
  }

  return (candidate.statusCode ?? candidate.status ?? candidate.response?.status) === 401
}

function restoreOnce(auth: AdminTokenSource): Promise<boolean> {
  const pending = pendingRestores.get(auth)

  if (pending) {
    return pending
  }

  const promise = Promise.resolve()
    .then(() => auth.restore())
    // restore 自身抛错等同于刷新失败：保持原始 401 抛给调用方。
    .catch(() => false)
    .finally(() => {
      pendingRestores.delete(auth)
    })

  pendingRestores.set(auth, promise)

  return promise
}

/**
 * Admin 请求的共享 401 处理（对齐 useAdminStats / useAdminKnowledgeContent）：
 * 首次请求 401 → `auth.restore()` 换新 access token → 成功则原样重放一次；
 * restore 失败或重放仍 401 时抛出原始错误，由页面进入正常错误态。
 */
export async function withFreshToken<T>(
  auth: AdminTokenSource,
  request: (token: string) => Promise<T>,
): Promise<T> {
  const token = auth.accessToken

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  try {
    return await request(token)
  } catch (requestError) {
    if (!isUnauthorized(requestError)) {
      throw requestError
    }

    const restored = await restoreOnce(auth)
    const freshToken = auth.accessToken

    if (!restored || !freshToken) {
      throw requestError
    }

    // 只重放一次：再次 401 直接抛给调用方，不会触发第二轮刷新。
    return await request(freshToken)
  }
}

/**
 * Admin 内容列表的共享逻辑（Work / Lab 共用）。
 * 使用后端分页 API（不做前端伪分页）：
 * Page → Composable → Service → /api/v1/admin/*。
 */
export function useAdminContentList<TDetail, TListItem>(options: {
  key: string
  /**
   * 列表只需要 `list`；`remove` 可选 —— 只读资源（如联系消息，V1 不做物理删除）
   * 不提供删除能力时，`removeItem` 会明确报错而不是静默失败。
   */
  resource: Pick<AdminContentResource<TDetail, TListItem>, 'list'> &
    Partial<Pick<AdminContentResource<TDetail, TListItem>, 'remove' | 'update'>>
  /** Experience 没有 status / featured 过滤：传 false 时不发送这两个查询参数 */
  filters?: { status?: boolean; featured?: boolean }
  /** 默认排序（Experience 用 sortOrder asc 对齐 Public 顺序） */
  defaultSort?: string
  defaultOrder?: 'asc' | 'desc'
  /** 默认每页条数（Media Library 用 24） */
  defaultPageSize?: number
  /** 是否发送 sort / order（Media API 不接受这两个参数） */
  sendSort?: boolean
}) {
  const auth = useAuthStore()
  const service = options.resource
  const useStatusFilter = options.filters?.status ?? true
  const useFeaturedFilter = options.filters?.featured ?? true
  const sendSort = options.sendSort ?? true

  const query = reactive({
    page: 1,
    pageSize: options.defaultPageSize ?? 20,
    status: '' as '' | 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
    featured: '' as '' | 'true' | 'false',
    search: '',
    sort: options.defaultSort ?? 'updatedAt',
    order: options.defaultOrder ?? ('desc' as 'asc' | 'desc'),
  })

  const { data, status, error, refresh } = useAsyncData(
    options.key,
    async () =>
      await withFreshToken(auth, (token) =>
        service.list(token, {
          page: query.page,
          pageSize: query.pageSize,
          ...(useStatusFilter && query.status ? { status: query.status } : {}),
          ...(useFeaturedFilter && query.featured ? { featured: query.featured } : {}),
          ...(query.search.trim() ? { search: query.search.trim() } : {}),
          ...(sendSort ? { sort: query.sort, order: query.order } : {}),
        }),
      ),
    { watch: [() => ({ ...query })] },
  )

  const items = computed<TListItem[]>(() => (data.value?.items ?? []) as TListItem[])
  const meta = computed<AdminContentListMeta | null>(() => data.value?.meta ?? null)

  async function removeItem(id: string) {
    const remove = service.remove

    if (!remove) {
      throw createError({ statusCode: 405, statusMessage: 'This resource does not support deletion' })
    }

    await withFreshToken(auth, (token) => remove(token, id))
    await refresh()
  }

  async function updateItem(id: string, payload: Record<string, unknown>) {
    const update = service.update

    if (!update) {
      throw createError({ statusCode: 405, statusMessage: 'This resource does not support updates' })
    }

    const updated = await withFreshToken(auth, (token) => update(token, id, payload))
    await refresh()
    return updated
  }

  async function removeItems(ids: string[]) {
    const remove = service.remove

    if (!remove) {
      throw createError({ statusCode: 405, statusMessage: 'This resource does not support deletion' })
    }

    for (const id of ids) {
      await withFreshToken(auth, (token) => remove(token, id))
    }

    await refresh()
  }

  async function updateItems(ids: string[], payload: Record<string, unknown>) {
    const update = service.update

    if (!update) {
      throw createError({ statusCode: 405, statusMessage: 'This resource does not support updates' })
    }

    for (const id of ids) {
      await withFreshToken(auth, (token) => update(token, id, payload))
    }

    await refresh()
  }

  function resetFilters() {
    query.status = ''
    query.featured = ''
    query.search = ''
    query.page = 1
  }

  /** 局部更新某一项（PATCH 成功后避免整页重新拉取） */
  function replaceItem(next: TListItem & { id: string }) {
    const current = data.value

    if (!current?.items) {
      return
    }

    data.value = {
      ...current,
      items: (current.items as Array<{ id: string }>).map((item) =>
        item.id === next.id ? next : item,
      ) as TListItem[],
    }
  }

  return {
    query,
    items,
    meta,
    status,
    error,
    refresh,
    removeItem,
    removeItems,
    updateItem,
    updateItems,
    resetFilters,
    replaceItem,
  }
}
