import { describe, expect, it } from 'vitest'
import auroraTokens from '../../app/assets/css/aurora-tokens.css?raw'
import auroraBase from '../../app/assets/css/aurora-base.css?raw'
import mainCss from '../../app/assets/css/main.css?raw'

function readToken(css: string, name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css)

  if (!match?.[1]) {
    throw new Error(`Token --${name} not found in aurora-tokens.css`)
  }

  return match[1]
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16) / 255,
  )

  const [red = 0, green = 0, blue = 0] = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(foreground: string, background: string): number {
  const luminances = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (a, b) => b - a,
  )
  const [lighter = 1, darker = 0] = luminances

  return (lighter + 0.05) / (darker + 0.05)
}

describe('aurora design tokens', () => {
  it('declares the dark aurora palette and fonts without overriding admin semantics', () => {
    for (const value of ['#0b0d12', '#10131a', '#e8ecf1', '#a3adbb', '#5eead4', '#60a5fa', '#a78bfa']) {
      expect(auroraTokens).toContain(value)
    }

    expect(auroraTokens).toContain('--font-aurora-sans')
    expect(auroraTokens).toContain('--font-aurora-mono')
    expect(auroraTokens).not.toContain('--color-background:')
    expect(auroraTokens).not.toContain('--color-ink:')
  })

  it('keeps text tokens at WCAG AA contrast on the void background', () => {
    const background = readToken(auroraTokens, 'color-void')

    for (const token of ['color-fog', 'color-mist', 'color-haze']) {
      const ratio = contrastRatio(readToken(auroraTokens, token), background)

      expect(ratio, `${token} on void → ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5)
    }

    for (const token of ['color-aurora-teal', 'color-aurora-blue', 'color-aurora-violet']) {
      const ratio = contrastRatio(readToken(auroraTokens, token), background)

      expect(ratio, `${token} on void → ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('is scoped to the public layout and imported by main.css', () => {
    expect(auroraBase).toContain('.aurora-site')
    expect(auroraBase).toContain('.aurora-body')
    expect(auroraBase).not.toMatch(/(^|\n)body\s*\{/)
    expect(mainCss).toContain("'./aurora-tokens.css'")
    expect(mainCss).toContain("'./aurora-components.css'")
    expect(mainCss).toContain("'./aurora-motion.css'")
  })
})
