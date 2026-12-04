import type { AboutContent } from '../types/about'

/**
 * About 页面内容入口（Phase 2C-3）。
 * 语言缺失时回退 zh-CN（AGENTS §9）；未来由 SiteSetting / Person 内容承载。
 */
export function useAboutContent() {
  const generated = useGeneratedContent()
  const content = computed<AboutContent>(() => generated.value.about)

  return { content }
}
