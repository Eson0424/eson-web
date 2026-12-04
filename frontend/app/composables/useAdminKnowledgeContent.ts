import {
  useKnowledgeContentService,
  type KnowledgeAdminDetail,
  type KnowledgeAdminItem,
  type KnowledgeContentMeta,
  type KnowledgeKind,
  type KnowledgeStatus,
  type KnowledgeVisibility,
} from '~/services/knowledge-content.service'

interface PublicContentMeta {
  contentVersion: string
  generatedAt: string
  sourceCommit: string
  sourceDirty: boolean
}

export function useAdminKnowledgeContent() {
  const auth = useAuthStore()
  const service = useKnowledgeContentService()

  const meta = ref<KnowledgeContentMeta | null>(null)
  const publicMeta = ref<PublicContentMeta | null>(null)
  const items = ref<KnowledgeAdminItem[]>([])
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function withFreshToken<T>(request: (token: string) => Promise<T>): Promise<T> {
    let token = auth.accessToken
    if (!token) {
      await auth.restore()
      token = auth.accessToken
    }
    if (!token) throw new Error('Unauthorized')

    try {
      return await request(token)
    } catch (requestError) {
      const requestStatus =
        (requestError as { statusCode?: number; status?: number }).statusCode ??
        (requestError as { status?: number }).status
      if (requestStatus !== 401 || !(await auth.restore())) throw requestError
      return request(auth.accessToken as string)
    }
  }

  async function load() {
    status.value = 'pending'
    error.value = null

    try {
      const [loadedMeta, firstPage, version] = await Promise.all([
        withFreshToken((token) => service.meta(token)),
        withFreshToken((token) =>
          service.list(token, { page: 1, pageSize: 100 }),
        ),
        $fetch<PublicContentMeta>('/content-version.json', { timeout: 10_000 }),
      ])

      const pages = firstPage.meta.totalPages
      const rest = await Promise.all(
        Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
          withFreshToken((token) =>
            service.list(token, { page: index + 2, pageSize: 100 }),
          ),
        ),
      )

      meta.value = loadedMeta
      publicMeta.value = version
      items.value = [firstPage, ...rest].flatMap((page) => page.data)
      status.value = 'success'
    } catch (loadError) {
      error.value = loadError
      status.value = 'error'
    }
  }

  async function getDetail(
    kind: KnowledgeKind,
    id: string,
    locale: 'zh-CN' | 'en-US',
  ): Promise<KnowledgeAdminDetail | null> {
    const records = await withFreshToken((token) => service.detail(token, kind, id, locale))
    return records[0] ?? null
  }

  const versionsMatch = computed(
    () =>
      Boolean(meta.value && publicMeta.value) &&
      meta.value?.contentVersion === publicMeta.value?.contentVersion,
  )

  return {
    meta,
    publicMeta,
    items,
    status,
    error,
    versionsMatch,
    load,
    getDetail,
  }
}

