import type { ExperienceSummary } from '../types/experience'

export interface HeadlineLine {
  before: string
  accent: string
}

/** Split a single line at its last comma (or last word for Latin text). */
function splitLine(line: string): HeadlineLine {
  const commaIndex = Math.max(line.lastIndexOf('，'), line.lastIndexOf(','))

  if (commaIndex >= 0 && commaIndex < line.length - 1) {
    return {
      before: line.slice(0, commaIndex + 1),
      accent: line.slice(commaIndex + 1).trim(),
    }
  }

  const spaceIndex = line.lastIndexOf(' ')

  if (spaceIndex > 0 && spaceIndex < line.length - 1) {
    return {
      before: line.slice(0, spaceIndex + 1),
      accent: line.slice(spaceIndex + 1).trim(),
    }
  }

  return { before: '', accent: line }
}

/** Preserve authored headline lines; only the final line gets an accent split. */
export function splitHeadlineLines(lines: string[]): HeadlineLine[] {
  const clean = lines.map((line) => line.trim()).filter(Boolean)

  return clean.map((line, index) =>
    index === clean.length - 1 ? splitLine(line) : { before: line, accent: '' },
  )
}

/** Split a hero headline into a normal part and the aurora-highlighted part. */
export function splitHeadline(lines: string[]): { before: string; accent: string } {
  const clean = lines.map((line) => line.trim()).filter(Boolean)

  if (clean.length === 0) {
    return { before: '', accent: '' }
  }

  const prefix = clean.slice(0, -1).join(' ')
  const last = splitLine(clean[clean.length - 1] ?? '')

  return {
    before: [prefix, last.before].filter(Boolean).join(' '),
    accent: last.accent,
  }
}

/** Full years since the earliest dated experience, minimum 1. */
export function countExperienceYears(items: ExperienceSummary[], now = new Date()): number {
  const starts = items
    .map((item) => item.startDate)
    .filter((value): value is string => Boolean(value))
    .sort()

  const earliest = starts[0]

  if (!earliest) {
    return 0
  }

  const start = new Date(earliest)

  if (Number.isNaN(start.getTime())) {
    return 0
  }

  const years = (now.getTime() - start.getTime()) / (365.25 * 24 * 60 * 60 * 1000)

  return Math.max(1, Math.floor(years))
}

/** Sort experiences newest first while keeping undated entries at the end. */
export function sortExperiences(items: ExperienceSummary[]): ExperienceSummary[] {
  return [...items].sort((a, b) => {
    if (a.current !== b.current) return a.current ? -1 : 1
    return (b.startDate ?? '').localeCompare(a.startDate ?? '')
  })
}

/** Map project/lab status text to a decorative aurora tone. */
export function statusTone(status: string | undefined): 'teal' | 'blue' | 'violet' | 'neutral' {
  const value = (status ?? '').toLowerCase()

  if (/(已上线|上线|完成|completed|live|released|shipped)/.test(value)) return 'teal'
  if (/(开发|测试|develop|building|testing|prototype|原型)/.test(value)) return 'blue'
  if (/(运营|operat|researching|research|研究|实验)/.test(value)) return 'violet'
  if (/(归档|archived)/.test(value)) return 'neutral'

  return 'neutral'
}

/** First N unique technologies from the knowledge-base technology groups. */
export function uniqueTechnologies(
  groups: Array<{ technologies: string[] }>,
  limit: number,
): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const group of groups) {
    for (const technology of group.technologies) {
      if (seen.has(technology)) continue

      seen.add(technology)
      result.push(technology)

      if (result.length >= limit) return result
    }
  }

  return result
}
