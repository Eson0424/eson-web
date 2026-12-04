import { describe, expect, it } from 'vitest'
import baseCss from '../../app/assets/css/base.css?raw'
import layoutCss from '../../app/assets/css/layout.css?raw'
import motionCss from '../../app/assets/css/motion.css?raw'
import siteCss from '../../app/assets/css/site.css?raw'
import tokensCss from '../../app/assets/css/tokens.css?raw'
import typographyCss from '../../app/assets/css/typography.css?raw'
import enUS from '../../i18n/locales/en-US.json'
import zhCN from '../../i18n/locales/zh-CN.json'

// Public surfaces must stay aligned with the latest native Penpot site frames.

function readToken(css: string, name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css)

  if (!match?.[1]) {
    throw new Error(`Token --${name} not found in tokens.css`)
  }

  return match[1]
}

function readSurfaceTokens(surface: 'surface-ink' | 'surface-paper'): string {
  const escapedSurface = surface.replace('-', '\\-')
  const match = new RegExp(`\\.${escapedSurface}\\s*\\{([\\s\\S]*?)\\n  \\}`).exec(layoutCss)

  if (!match?.[1]) {
    throw new Error(`Surface ${surface} not found in layout.css`)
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

describe('design tokens', () => {
  it('declares the Penpot mineral, graphite and rust palette', () => {
    for (const value of ['#f2f4f1', '#fafbf8', '#1e2b2d', '#536263', '#d7deda', '#b34732']) {
      expect(tokensCss).toContain(value)
    }
    for (const obsolete of ['#07090a', '#d9ff57', '#ff6a3d', '#f2f0e9']) {
      expect(tokensCss).not.toContain(obsolete)
    }
  })

  it('keeps every text token at WCAG AA contrast on all surfaces', () => {
    const backgrounds = ['color-background', 'color-surface', 'color-surface-elevated']

    for (const token of ['color-ink', 'color-ink-secondary', 'color-ink-muted']) {
      for (const background of backgrounds) {
        const ratio = contrastRatio(
          readToken(tokensCss, token),
          readToken(tokensCss, background),
        )

        expect(ratio, `${token} on ${background} → ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('declares the restrained radius scale', () => {
    for (const value of ['0.25rem', '0.375rem', '0.5rem']) {
      expect(tokensCss).toContain(value)
    }
  })

  it('declares the Penpot motion durations', () => {
    for (const value of ['160ms', '220ms', '420ms', '240ms']) {
      expect(tokensCss).toContain(value)
    }
  })

  it('declares the Penpot 768px tablet breakpoint and page container', () => {
    expect(tokensCss).toContain('--breakpoint-tablet: 48rem')
    expect(tokensCss).toContain('--breakpoint-desktop: 64rem')
    expect(tokensCss).toContain('--breakpoint-wide: 90rem')
    expect(tokensCss).toContain('--container-page: 90rem')
    expect(tokensCss).toContain('--container-reading: 47.5rem')
  })

  it('declares the stacking order tokens instead of magic numbers', () => {
    expect(tokensCss).toContain('--z-header')
    expect(tokensCss).toContain('--z-overlay')
    expect(tokensCss).toContain('--z-modal')
  })

  it('declares IBM Plex, Noto Sans SC and the rust accent', () => {
    expect(tokensCss).toContain('--font-display')
    expect(tokensCss).toContain('IBM Plex Sans')
    expect(tokensCss).toContain('Noto Sans SC')
    expect(tokensCss).toContain('--color-accent: #b34732')
    expect(tokensCss).not.toContain('Space Grotesk')
  })

  it('keeps the site accent and muted text at WCAG AA contrast on light surfaces', () => {
    expect(contrastRatio('#a23b28', '#f2f4f1')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#536263', '#f2f4f1')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#536263', '#fafbf8')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#ffffff', '#b34732')).toBeGreaterThanOrEqual(4.5)
  })

  it('defines paired semantic foreground and background tokens', () => {
    for (const token of [
      'color-text-primary',
      'color-text-secondary',
      'color-text-muted',
      'color-text-accent',
      'color-background-primary',
      'color-background-secondary',
      'color-border-primary',
      'color-accent-primary',
    ]) {
      expect(tokensCss).toContain(`--${token}:`)
    }
  })

  it('keeps semantic text tokens and accent foregrounds AA-safe on both surfaces', () => {
    for (const surface of ['surface-ink', 'surface-paper'] as const) {
      const scopedCss = readSurfaceTokens(surface)
      const backgroundPrimary = readToken(scopedCss, 'color-background-primary')
      const backgroundSecondary = readToken(scopedCss, 'color-background-secondary')
      const accentPrimary = readToken(scopedCss, 'color-accent-primary')
      const accentContrast = readToken(scopedCss, 'color-accent-contrast')

      for (const textToken of [
        'color-text-primary',
        'color-text-secondary',
        'color-text-muted',
        'color-text-accent',
      ]) {
        const foreground = readToken(scopedCss, textToken)

        for (const background of [backgroundPrimary, backgroundSecondary]) {
          const ratio = contrastRatio(foreground, background)

          expect(
            ratio,
            `${surface} ${textToken} on ${background} → ${ratio.toFixed(2)}:1`,
          ).toBeGreaterThanOrEqual(4.5)
        }
      }

      expect(
        contrastRatio(accentContrast, accentPrimary),
        `${surface} accent contrast → ${contrastRatio(accentContrast, accentPrimary).toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('portfolio line-break translations', () => {
  it('stores intentional portfolio line breaks as newline characters', () => {
    for (const locale of [zhCN, enUS]) {
      expect(locale.portfolio.case.title).toContain('\n')
      expect(locale.portfolio.case.title).not.toContain('\\n')
      expect(locale.portfolio.about.workingSteps).toContain('\n')
      expect(locale.portfolio.about.workingSteps).not.toContain('\\n')
    }
  })
})

describe('typography and motion foundation', () => {
  it('exposes the full type scale as classes', () => {
    for (const className of [
      '.type-display',
      '.type-h1',
      '.type-h2',
      '.type-h3',
      '.type-body',
      '.type-small',
      '.type-meta',
    ]) {
      expect(typographyCss).toContain(className)
    }
  })

  it('keeps every declared site font size at 14px or above', () => {
    const declarations = [...siteCss.matchAll(/\bfont(?:-size)?:\s*([^;]+);/g)]

    for (const [, declaration = ''] of declarations) {
      for (const [, value = ''] of declaration.matchAll(/\b(\d+(?:\.\d+)?)px\b/g)) {
        expect(Number.parseFloat(value), declaration).toBeGreaterThanOrEqual(14)
      }
    }

    expect(tokensCss).toContain('--text-min: 14px;')
    expect(tokensCss).toContain('--text-meta: var(--text-min);')
  })

  it('adjusts line height for Chinese typography', () => {
    expect(typographyCss).toContain("html[lang^='zh']")
  })

  it('defines page transition hooks', () => {
    expect(motionCss).toContain('.page-enter-active')
    expect(motionCss).toContain('.page-leave-active')
  })

  it('uses a restrained reveal entrance rather than hiding page content', () => {
    expect(motionCss).toContain('from { opacity: .82;')
    expect(motionCss).not.toContain('opacity: 0.18;')
    expect(motionCss).toContain('.site-motion-step')
  })

  it('disables non-essential motion when reduced motion is requested', () => {
    expect(baseCss).toContain('prefers-reduced-motion: reduce')
  })
})
