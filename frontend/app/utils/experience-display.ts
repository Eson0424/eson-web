/**
 * Public Experience 展示规则。
 *
 * 数据库与 Admin 保留完整的 employmentType 枚举值；Public 层只决定「要不要展示」：
 * - `OTHER` 用于学历等并非雇佣类型的条目，在公开时间线上没有语义，因此 Public 页面不展示；
 * - 其余取值由 i18n（`experience.employmentTypes.*`）提供文案。
 *
 * R-19：旧 Admin Experience 表单已下线，这里只保留 Public i18n 契约仍需的枚举取值；
 * 此前无生产调用方的 `isPublicEmploymentTypeVisible` 已删除。
 */

/** employment_type 取值（DATABASE §22） */
export const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'FREELANCE',
  'CONTRACT',
  'SELF_EMPLOYED',
  'OTHER',
] as const
