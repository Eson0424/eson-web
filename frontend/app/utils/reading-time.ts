import type { WritingContentBlock } from '~/types/writing'

const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g
const WORD_PATTERN = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g

/**
 * Estimate reading time from the actual body. The minimum remains one minute,
 * but longer articles now grow with their content instead of sharing a fixed value.
 */
export function calculateReadingTimeMinutesFromText(
  value: string,
  cjkCharactersPerMinute = 300,
  wordsPerMinute = 200,
): number {
  const text = value.trim()
  if (!text) return 1

  const cjkCharacters = text.match(CJK_PATTERN)?.length ?? 0
  const words = text.match(WORD_PATTERN)?.length ?? 0
  const minutes = cjkCharacters / cjkCharactersPerMinute + words / wordsPerMinute

  return Math.max(1, Math.ceil(minutes))
}

function writingBlockText(block: WritingContentBlock): string {
  switch (block.kind) {
    case 'heading':
    case 'paragraph':
    case 'quote':
      return block.text
    case 'list':
      return block.items.join(' ')
    case 'code':
      return block.code
  }
}

export function calculateReadingTimeMinutes(blocks: WritingContentBlock[]): number {
  return calculateReadingTimeMinutesFromText(blocks.map(writingBlockText).join('\n\n'))
}
