import { describe, expect, it } from 'vitest'
import {
  countExperienceYears,
  sortExperiences,
  splitHeadline,
  splitHeadlineLines,
  statusTone,
  uniqueTechnologies,
} from '../../app/utils/aurora'
import type { ExperienceSummary } from '../../app/types/experience'

function experience(overrides: Partial<ExperienceSummary>): ExperienceSummary {
  return {
    id: overrides.id ?? 'experience',
    slug: overrides.slug ?? 'experience',
    title: overrides.title ?? 'Role',
    summary: overrides.summary ?? 'Summary',
    technologies: overrides.technologies ?? [],
    ...overrides,
  }
}

describe('splitHeadlineLines', () => {
  it('keeps a single authored line and accents the part after the Chinese comma', () => {
    expect(splitHeadlineLines(['从界面，到产品。'])).toEqual([
      { before: '从界面，', accent: '到产品。' },
    ])
  })

  it('preserves multiple authored lines without inserting spaces', () => {
    expect(splitHeadlineLines(['一起构建', '一些真正', '有用的东西。'])).toEqual([
      { before: '一起构建', accent: '' },
      { before: '一些真正', accent: '' },
      { before: '', accent: '有用的东西。' },
    ])
  })

  it('accents the final word of a Latin line', () => {
    expect(splitHeadlineLines(['From interfaces to products.'])).toEqual([
      { before: 'From interfaces to ', accent: 'products.' },
    ])
  })

  it('returns an empty list for empty input', () => {
    expect(splitHeadlineLines([])).toEqual([])
  })

  it('keeps the legacy single-string helper consistent', () => {
    expect(splitHeadline(['从界面，到产品。'])).toEqual({
      before: '从界面，',
      accent: '到产品。',
    })
  })
})

describe('countExperienceYears', () => {
  const now = new Date('2026-12-04T00:00:00Z')

  it('counts full years from the earliest dated experience', () => {
    expect(
      countExperienceYears([experience({ startDate: '2019-10-01' })], now),
    ).toBe(7)
  })

  it('returns 0 without dated experience and never less than 1 with one', () => {
    expect(countExperienceYears([], now)).toBe(0)
    expect(countExperienceYears([experience({ startDate: '2026-11-01' })], now)).toBe(1)
  })
})

describe('sortExperiences', () => {
  it('puts current roles first, then newest start date', () => {
    const sorted = sortExperiences([
      experience({ id: 'old', startDate: '2019-10-01' }),
      experience({ id: 'current', startDate: '2026-09-01', current: true }),
      experience({ id: 'newer', startDate: '2025-07-01' }),
    ])

    expect(sorted.map((item) => item.id)).toEqual(['current', 'newer', 'old'])
  })
})

describe('statusTone', () => {
  it('maps real project states to aurora tones', () => {
    expect(statusTone('已上线，持续迭代')).toBe('teal')
    expect(statusTone('持续开发，独立产品实验')).toBe('blue')
    expect(statusTone('持续运营，持续实验')).toBe('violet')
    expect(statusTone('research')).toBe('violet')
    expect(statusTone(undefined)).toBe('neutral')
  })
})

describe('uniqueTechnologies', () => {
  it('deduplicates and limits the technology list', () => {
    expect(
      uniqueTechnologies(
        [{ technologies: ['Nuxt', 'Vue', 'TypeScript'] }, { technologies: ['Vue', 'NestJS'] }],
        3,
      ),
    ).toEqual(['Nuxt', 'Vue', 'TypeScript'])
  })
})
