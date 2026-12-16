import { describe, expect, it } from 'vitest'
import component from '../../app/components/admin/AdminKnowledgeContent.vue?raw'
import page from '../../app/pages/admin/content-source.vue?raw'

// R-22：query 参数响应性 —— `fixedKind` 必须在同一组件内跟随 query 变化。
// 当前单测环境没有组件测试运行时（无 @vue/test-utils / SFC 编译插件），
// 因此按仓库既有做法（scaffold.spec.ts / filing.spec.ts）对源码做回归守卫。

describe('AdminKnowledgeContent kind filter', () => {
  it('no longer reads the kind prop only once at setup time', () => {
    expect(component).not.toContain('const { kind: fixedKind } = defineProps')
    expect(component).toContain('const props = defineProps<{')
  })

  it('keeps the kind filter in sync with the prop through an immediate watcher', () => {
    expect(component).toMatch(/watch\(\s*\(\) => props\.kind,/)
    expect(component).toContain('immediate: true')
    expect(component).toContain("kind.value = value ?? ''")
  })

  it('resets the filter to the current prop value instead of the initial one', () => {
    expect(component).toContain("kind.value = fixedKind.value ?? ''")
  })

  it('is fed by a reactive query value from the content-source page', () => {
    // 页面侧已经是 computed，query 变化会重新计算 prop：无需修改。
    expect(page).toMatch(/const kind = computed\(/)
    expect(page).toContain('<AdminKnowledgeContent :kind="kind" />')
  })
})
