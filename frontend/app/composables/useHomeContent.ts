import type { HomeContent } from '../types/content'

/**
 * 首页品牌与章节文案入口。
 *
 * 品牌文案来自 ESON Knowledge Base 生成快照；
 * Work / Lab / Writing / Experience 条目由 useHomeSections() 从同一快照加载。
 * 语言缺失时回退 zh-CN。
 */
export function useHomeContent() {
  const generated = useGeneratedContent()
  const content = computed<HomeContent>(() => generated.value.home)

  return { content }
}

/** 首页内容区块的展示条数（PRD §9：精选 3 条、其余 3 条） */
const HOME_SECTION_LIMIT = 3

/**
 * 首页内容区块状态：文案与条目均来自资料库生成的统一内容快照。
 */
export function useHomeSections() {
  const { content } = useHomeContent()
  const work = useWorkList()
  const lab = useLabList()
  const writing = useWritingList()
  const experience = useExperienceList()

  const workItems = computed(() => pickHighlighted(work.items.value, work.featured.value))
  const labItems = computed(() => pickHighlighted(lab.items.value, lab.featured.value))
  const writingItems = computed(() => pickHighlighted(writing.items.value, writing.featured.value))
  const experienceItems = computed(() => experience.items.value.slice(0, HOME_SECTION_LIMIT))

  return {
    selectedWork: computed(() => ({ ...content.value.selectedWork, items: workItems.value })),
    capabilities: computed(() => content.value.capabilities),
    lab: computed(() => ({ ...content.value.lab, items: labItems.value })),
    writing: computed(() => ({ ...content.value.writing, items: writingItems.value })),
    experience: computed(() => ({ ...content.value.experience, items: experienceItems.value })),
    workStatus: work.status,
    labStatus: lab.status,
    writingStatus: writing.status,
    experienceStatus: experience.status,
    retryWork: work.refresh,
    retryLab: lab.refresh,
    retryWriting: writing.refresh,
    retryExperience: experience.refresh,
  }
}

/** 精选优先，不足则用剩余内容补齐（不改动 API 排序） */
function pickHighlighted<TItem>(items: TItem[], featured: TItem[]): TItem[] {
  const ordered = [...featured, ...items.filter((item) => !featured.includes(item))]

  return ordered.slice(0, HOME_SECTION_LIMIT)
}
