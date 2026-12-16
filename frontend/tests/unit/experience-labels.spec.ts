import { describe, expect, it } from 'vitest'
import enUS from '../../i18n/locales/en-US.json'
import zhCN from '../../i18n/locales/zh-CN.json'
import { EMPLOYMENT_TYPES } from '../../app/utils/experience-display'

// P1-2：Public Experience 页面不得直接显示数据库枚举（FULL_TIME 等）。
// 这里锁定「所有真实存在的 employmentType 都有 Public i18n 映射」这一契约。

const PUBLIC_LABELS: Record<'zh-CN' | 'en-US', Record<string, string>> = {
  'zh-CN': zhCN.experience.employmentTypes,
  'en-US': enUS.experience.employmentTypes,
}

describe('public experience employmentType labels', () => {
  it('maps every employment type that exists in the admin constants', () => {
    for (const locale of ['zh-CN', 'en-US'] as const) {
      for (const type of EMPLOYMENT_TYPES) {
        const label = PUBLIC_LABELS[locale][type]

        expect(label, `${locale}: ${type} must have a public label`).toBeTruthy()
      }
    }
  })

  it('never uses the raw enum value as the visible label', () => {
    for (const locale of ['zh-CN', 'en-US'] as const) {
      for (const type of EMPLOYMENT_TYPES) {
        expect(PUBLIC_LABELS[locale][type], `${locale}: ${type}`).not.toBe(type)
        expect(PUBLIC_LABELS[locale][type], `${locale}: ${type}`).not.toMatch(/^[A-Z_]+$/)
      }
    }
  })

  it('ships the approved wording for the two types currently in use', () => {
    expect(PUBLIC_LABELS['zh-CN'].FULL_TIME).toBe('全职')
    expect(PUBLIC_LABELS['zh-CN'].SELF_EMPLOYED).toBe('独立开发 / 自由职业')
    expect(PUBLIC_LABELS['en-US'].FULL_TIME).toBe('Full-time')
    expect(PUBLIC_LABELS['en-US'].SELF_EMPLOYED).toBe('Independent / Freelance')
  })

  it('keeps the same key set in both locales', () => {
    expect(Object.keys(PUBLIC_LABELS['zh-CN']).sort()).toEqual(
      Object.keys(PUBLIC_LABELS['en-US']).sort(),
    )
  })
})
