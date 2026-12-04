import type { ContactContent, ContactFieldConfig } from '../types/contact'

/**
 * Contact 页面内容入口（Phase 2C-3）。
 * 内容（标题、渠道、字段配置）来自 Knowledge Base 生成快照；
 * 表单提交仍使用 POST /api/v1/contact（docs/API.md §17）。
 */
export function useContactContent() {
  const generated = useGeneratedContent()
  const content = computed<ContactContent>(() => generated.value.contact)
  const fields = computed<ContactFieldConfig[]>(() => content.value.form.fields)

  return { content, fields }
}
