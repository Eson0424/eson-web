import type { WorkSummary } from '../types/content'
import type { WorkDetail } from '../types/work'
import { hasDevelopmentPlaceholder } from '../utils/content-quality'

export function resolveErrorStatus(error: unknown): number {
  if (!error) return 0
  const candidate = error as { status?: number; statusCode?: number; response?: { status?: number } }
  return candidate.status ?? candidate.statusCode ?? candidate.response?.status ?? 0
}

export type ContentStatus = 'pending' | 'success' | 'empty' | 'error'

export function useWorkList() {
  const generated = useGeneratedContent()
  const items = computed<WorkSummary[]>(() =>
    generated.value.projects.filter(
      (item) => !hasDevelopmentPlaceholder(item.title, item.subtitle, item.summary),
    ),
  )
  const featured = computed(() => items.value.filter((item) => item.featured))
  const remaining = computed(() => items.value.filter((item) => !item.featured))
  const status = computed<ContentStatus>(() => (items.value.length > 0 ? 'success' : 'empty'))
  const refresh = async () => undefined

  return { items, featured, remaining, status, refresh }
}

export function useWorkDetail(slug: MaybeRefOrGetter<string>) {
  const generated = useGeneratedContent()
  const work = computed<WorkDetail | null>(
    () => generated.value.projects.find((item) => item.slug === toValue(slug)) ?? null,
  )
  const notFound = computed(
    () =>
      !work.value ||
      hasDevelopmentPlaceholder(work.value.title, work.value.subtitle, work.value.summary),
  )

  return Object.assign(Promise.resolve(), { work, notFound })
}
