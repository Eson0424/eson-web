import type { ExperienceSummary } from '../types/experience'
import { hasDevelopmentPlaceholder } from '../utils/content-quality'
import type { ContentStatus } from './useWorkContent'

export function useExperienceList() {
  const generated = useGeneratedContent()
  const items = computed<ExperienceSummary[]>(() =>
    generated.value.experiences.filter(
      (item) => !hasDevelopmentPlaceholder(item.title, item.organization, item.summary),
    ),
  )
  const status = computed<ContentStatus>(() => (items.value.length > 0 ? 'success' : 'empty'))
  const refresh = async () => undefined

  return { items, status, refresh }
}
