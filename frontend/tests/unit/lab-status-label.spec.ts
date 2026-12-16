import { describe, expect, it } from 'vitest'
import labCard from '../../app/components/lab/LabCard.vue?raw'
import enUS from '../../i18n/locales/en-US.json'
import zhCN from '../../i18n/locales/zh-CN.json'

// R-22：未知 Lab 状态不得把原始枚举渲染到页面。
// 没有组件测试运行时，因此按仓库既有做法对源码与语言包做回归守卫。

const KNOWN_STATUSES = [
  'researching',
  'building',
  'testing',
  'completed',
  'archived',
  'prototype',
  'ongoing',
  'research',
  'paused',
] as const

describe('LabCard status label', () => {
  it('checks the key before translating and falls back to a safe label', () => {
    expect(labCard).toContain('const { t, te } = useI18n()')
    expect(labCard).toContain('te(statusKey.value)')
    expect(labCard).toContain("t('lab.status.unknown')")
    // 不能再出现无回退的直接拼接。
    expect(labCard).not.toContain('t(`lab.status.${item.status}`)')
  })

  it('ships the fallback key in both locales', () => {
    for (const [locale, messages] of Object.entries({ 'zh-CN': zhCN, 'en-US': enUS })) {
      const status = messages.lab.status as Record<string, string>

      expect(Object.keys(status), locale).toContain('unknown')
      expect(status.unknown?.trim().length, locale).toBeGreaterThan(0)
    }
  })

  it('keeps every known status mapped in both locales', () => {
    for (const [locale, messages] of Object.entries({ 'zh-CN': zhCN, 'en-US': enUS })) {
      const status = messages.lab.status as Record<string, string>

      for (const key of KNOWN_STATUSES) {
        expect(Object.keys(status), `${locale}:${key}`).toContain(key)
      }
    }
  })
})
