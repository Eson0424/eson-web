import { describe, expect, it } from 'vitest'
import { hasDevelopmentPlaceholder } from '../../app/utils/content-quality'

describe('public content quality', () => {
  it('detects the known QA seed markers', () => {
    expect(hasDevelopmentPlaceholder('占位项目')).toBe(true)
    expect(hasDevelopmentPlaceholder('Agent Workflow（占位）')).toBe(true)
    expect(hasDevelopmentPlaceholder('Placeholder content for development and API QA')).toBe(true)
    expect(hasDevelopmentPlaceholder('Placeholder project')).toBe(true)
    expect(hasDevelopmentPlaceholder('Role placeholder')).toBe(true)
  })

  it('keeps real project and writing content visible', () => {
    expect(hasDevelopmentPlaceholder('Eson_web', '从个人网站，到一套完整的数字产品')).toBe(false)
    expect(hasDevelopmentPlaceholder('ComfyUI / AIGC Workflow', '可复用的工作流')).toBe(false)
  })
})
