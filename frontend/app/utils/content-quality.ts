/**
 * Development seed records are intentionally excluded from Public presentation.
 * Admin and the database remain untouched; this guard prevents known QA-only
 * strings from being presented as real portfolio evidence.
 */
const PLACEHOLDER_MARKERS = [
  '占位项目',
  '占位文章',
  '占位条目',
  '职位占位',
  'placeholder content for development and api qa',
  'placeholder project',
  'placeholder entry',
  'placeholder article',
  'role placeholder',
  'agent workflow（占位）',
  'commerce automation（占位）',
  'agent 工作流原型（占位）',
] as const

export function hasDevelopmentPlaceholder(
  ...values: Array<string | null | undefined>
): boolean {
  const searchable = values
    .filter((value): value is string => Boolean(value?.trim()))
    .join(' ')
    .toLowerCase()

  return PLACEHOLDER_MARKERS.some((marker) => searchable.includes(marker))
}
