import { DEFAULT_LOCALE, type AppLocale } from '../types/locale'
import { WEBSITE_CONTENT } from '../data/content.generated'

/** Public pages read the generated ESON Knowledge Base snapshot. */
export function useGeneratedContent() {
  const { locale } = useI18n()

  return computed(() => WEBSITE_CONTENT[locale.value as AppLocale] ?? WEBSITE_CONTENT[DEFAULT_LOCALE])
}
