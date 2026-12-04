import type { WritingDetail, WritingSummary } from '../types/writing'
import { hasDevelopmentPlaceholder } from '../utils/content-quality'
import type { ContentStatus } from './useWorkContent'

export function useWritingList() {
  const generated = useGeneratedContent()
  const items = computed<WritingSummary[]>(() =>
    generated.value.writing.filter(
      (item) => !hasDevelopmentPlaceholder(item.title, item.subtitle, item.excerpt),
    ),
  )
  const featured = computed(() => items.value.filter((item) => item.featured))
  const remaining = computed(() => items.value.filter((item) => !item.featured))
  const status = computed<ContentStatus>(() => (items.value.length > 0 ? 'success' : 'empty'))
  const refresh = async () => undefined

  return { items, featured, remaining, status, refresh }
}

export function useWritingDetail(slug: MaybeRefOrGetter<string>) {
  const generated = useGeneratedContent()
  const article = computed<WritingDetail | null>(
    () => generated.value.writing.find((item) => item.slug === toValue(slug)) ?? null,
  )
  const notFound = computed(
    () =>
      !article.value ||
      hasDevelopmentPlaceholder(article.value.title, article.value.subtitle, article.value.excerpt),
  )

  return Object.assign(Promise.resolve(), { article, notFound })
}

export function useWritingNavigation(currentSlug: MaybeRefOrGetter<string>) {
  const { items } = useWritingList()
  const index = computed(() => items.value.findIndex((item) => item.slug === toValue(currentSlug)))
  const previous = computed(() => (index.value > 0 ? (items.value[index.value - 1] ?? null) : null))
  const next = computed(() => items.value[index.value + 1] ?? null)
  const related = computed(() => {
    const current = items.value[index.value]
    if (!current) return []

    const others = items.value.filter((item) => item.slug !== current.slug)
    const sameCategory = others.filter((item) =>
      item.categories.some((category) => current.categories.includes(category)),
    )
    const rest = others.filter((item) => !sameCategory.includes(item))
    return [...sameCategory, ...rest].slice(0, Math.min(3, Math.max(items.value.length - 1, 0)))
  })

  return { previous, next, related }
}
