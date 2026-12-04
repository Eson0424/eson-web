import type { LabDetail, LabSummary } from '../types/lab'
import { hasDevelopmentPlaceholder } from '../utils/content-quality'
import type { ContentStatus } from './useWorkContent'

export function useLabList() {
  const generated = useGeneratedContent()
  const items = computed<LabSummary[]>(() =>
    generated.value.labs.filter(
      (item) => !hasDevelopmentPlaceholder(item.title, item.subtitle, item.summary),
    ),
  )
  const featured = computed(() => items.value.filter((item) => item.featured))
  const remaining = computed(() => items.value.filter((item) => !item.featured))
  const status = computed<ContentStatus>(() => (items.value.length > 0 ? 'success' : 'empty'))
  const refresh = async () => undefined

  return { items, featured, remaining, status, refresh }
}

export function useLabDetail(slug: MaybeRefOrGetter<string>) {
  const generated = useGeneratedContent()
  const experiment = computed<LabDetail | null>(
    () => generated.value.labs.find((item) => item.slug === toValue(slug)) ?? null,
  )
  const notFound = computed(
    () =>
      !experiment.value ||
      hasDevelopmentPlaceholder(
        experiment.value.title,
        experiment.value.subtitle,
        experiment.value.summary,
      ),
  )

  return Object.assign(Promise.resolve(), { experiment, notFound })
}
