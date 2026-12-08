import type { WorkCaseStudySection, WorkDetail, WorkSectionId } from '~/types/work'

export type WorkCaseStudyViewSectionId =
  | 'overview'
  | 'background'
  | 'problem'
  | 'role'
  | 'solution'
  | 'technology'
  | 'results'
  | 'status'

export interface WorkCaseStudyViewSection {
  id: WorkCaseStudyViewSectionId
  titleKey: string
  kind: 'text' | 'technology'
  paragraphs: string[]
  bullets?: string[]
}

const SOURCE_ORDER: WorkSectionId[] = [
  'overview',
  'approach',
  'problem',
  'architecture',
  'technology',
  'design',
  'implementation',
  'results',
]

function resolveSection(
  detail: WorkDetail,
  id: WorkSectionId,
  fallbackIndex: number,
): WorkCaseStudySection | undefined {
  return (
    detail.sections.find((section) => section.id === id) ??
    detail.sections.find((section) => section.id === SOURCE_ORDER[fallbackIndex]) ??
    detail.sections[fallbackIndex]
  )
}

function mergeSections(
  sections: Array<WorkCaseStudySection | undefined>,
  kind: 'text' | 'technology',
): Pick<WorkCaseStudyViewSection, 'paragraphs' | 'bullets'> & {
  kind: 'text' | 'technology'
} {
  const paragraphs = sections.flatMap((section) => section?.paragraphs ?? [])
  const bullets = sections.flatMap((section) => section?.bullets ?? [])

  return {
    kind,
    paragraphs,
    ...(bullets.length ? { bullets } : {}),
  }
}

/**
 * Present each case study in the same reading order while preserving the
 * source copy. "Core work" and "solution" are merged under Solutions so the
 * eight public sections remain factual and do not drop authored detail.
 */
export function buildWorkCaseStudySections(detail: WorkDetail): WorkCaseStudyViewSection[] {
  const background = resolveSection(detail, 'overview', 0)
  const problem = resolveSection(detail, 'approach', 1)
  const role = resolveSection(detail, 'problem', 2)
  const solution = mergeSections(
    [
      resolveSection(detail, 'architecture', 3),
      resolveSection(detail, 'technology', 4),
    ],
    'text',
  )
  const technology = mergeSections([resolveSection(detail, 'design', 5)], 'technology')
  const results = mergeSections([resolveSection(detail, 'implementation', 6)], 'text')
  const status = mergeSections([resolveSection(detail, 'results', 7)], 'text')

  const sections: WorkCaseStudyViewSection[] = [
    {
      id: 'overview',
      titleKey: 'work.caseStudy.overview',
      kind: 'text',
      paragraphs: [detail.summary],
    },
    { id: 'background', titleKey: 'work.caseStudy.background', ...mergeSections([background], 'text') },
    { id: 'problem', titleKey: 'work.caseStudy.problem', ...mergeSections([problem], 'text') },
    { id: 'role', titleKey: 'work.caseStudy.role', ...mergeSections([role], 'text') },
    { id: 'solution', titleKey: 'work.caseStudy.solution', ...solution },
    { id: 'technology', titleKey: 'work.caseStudy.technology', ...technology },
    { id: 'results', titleKey: 'work.caseStudy.results', ...results },
    { id: 'status', titleKey: 'work.caseStudy.status', ...status },
  ]

  return sections.filter(
    (section) =>
      section.paragraphs.length > 0 ||
      Boolean('bullets' in section && section.bullets?.length) ||
      section.kind === 'technology',
  )
}
