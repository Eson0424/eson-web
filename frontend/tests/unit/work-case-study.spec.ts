import { describe, expect, it } from 'vitest'
import { WEBSITE_CONTENT } from '../../app/data/content.generated'
import { buildWorkCaseStudySections } from '../../app/utils/work-case-study'

describe('work case study presentation', () => {
  it('uses the same eight-section structure for every locale and project', () => {
    for (const locale of ['zh-CN', 'en-US'] as const) {
      for (const project of WEBSITE_CONTENT[locale].projects) {
        const sections = buildWorkCaseStudySections(project)

        expect(sections.map((section) => section.id), `${locale}:${project.slug}`).toEqual([
          'overview',
          'background',
          'problem',
          'role',
          'solution',
          'technology',
          'results',
          'status',
        ])
      }
    }
  })

  it('moves authored core-work detail into the solution without dropping it', () => {
    const project = WEBSITE_CONTENT['zh-CN'].projects.find((item) => item.slug === 'amazon-ai')!
    const solution = buildWorkCaseStudySections(project).find((section) => section.id === 'solution')

    expect(solution?.bullets).toContain('多类型报告导入：支持 CSV、XLSX、XLS')
    expect(solution?.paragraphs.join(' ')).toContain('9 条诊断规则')
  })
})
