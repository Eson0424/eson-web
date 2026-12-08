import { describe, expect, it } from 'vitest'
import {
  calculateReadingTimeMinutes,
  calculateReadingTimeMinutesFromText,
} from '../../app/utils/reading-time'

describe('reading time', () => {
  it('grows with the actual body length', () => {
    const short = calculateReadingTimeMinutesFromText('短文。')
    const long = calculateReadingTimeMinutesFromText('内容'.repeat(900))

    expect(short).toBe(1)
    expect(long).toBe(6)
    expect(long).toBeGreaterThan(short)
  })

  it('counts Chinese characters and Latin words independently', () => {
    expect(calculateReadingTimeMinutesFromText('中'.repeat(600))).toBe(2)
    expect(calculateReadingTimeMinutesFromText(Array.from({ length: 450 }, () => 'word').join(' '))).toBe(3)
  })

  it('counts text in every writing block and keeps a one-minute floor', () => {
    expect(
      calculateReadingTimeMinutes([
        { kind: 'heading', id: 'h', level: 2, text: 'Heading' },
        { kind: 'paragraph', id: 'p', text: '文'.repeat(600) },
        { kind: 'list', id: 'l', items: ['one', 'two'] },
      ]),
    ).toBe(3)
    expect(calculateReadingTimeMinutes([])).toBe(1)
  })
})
