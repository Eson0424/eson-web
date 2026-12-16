import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import fontsCss from '../../app/assets/css/fonts.css?raw'
import mainCss from '../../app/assets/css/main.css?raw'
import nuxtConfig from '../../nuxt.config.ts?raw'

// Code review R-14: fonts must be self-hosted, never loaded from Google Fonts.

const THIRD_PARTY_FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

const publicDir = fileURLToPath(new URL('../../public/', import.meta.url))

function readFontSources(css: string): string[] {
  return [...css.matchAll(/url\('([^']+)'\)/g)].map(([, url = '']) => url)
}

describe('self-hosted fonts', () => {
  it('keeps third-party font hosts out of nuxt.config.ts', () => {
    for (const host of THIRD_PARTY_FONT_HOSTS) {
      expect(nuxtConfig).not.toContain(host)
    }

    expect(nuxtConfig).not.toContain('googleapis')
    expect(nuxtConfig).not.toContain('gstatic')
  })

  it('keeps third-party font hosts out of the global CSS entry', () => {
    for (const css of [mainCss, fontsCss]) {
      for (const host of THIRD_PARTY_FONT_HOSTS) {
        expect(css).not.toContain(host)
      }
    }

    expect(mainCss).toContain("'./fonts.css'")
  })

  it('declares every design-token font family with a local swap face', () => {
    for (const family of ['IBM Plex Sans', 'IBM Plex Mono', 'Inter', 'Noto Sans SC']) {
      expect(fontsCss).toContain(`font-family: '${family}'`)
    }

    const faceCount = fontsCss.match(/@font-face/g)?.length ?? 0

    expect(faceCount).toBeGreaterThan(0)
    expect(fontsCss.match(/font-display: swap/g)?.length).toBe(faceCount)
  })

  it('only references font files that exist under public/fonts', () => {
    const sources = readFontSources(fontsCss)

    expect(sources.length).toBeGreaterThan(0)

    for (const source of sources) {
      expect(source.startsWith('/fonts/'), source).toBe(true)

      const file = fileURLToPath(new URL(`../../public${source}`, import.meta.url))

      expect(existsSync(file), source).toBe(true)
      expect(statSync(file).size, source).toBeGreaterThan(0)
    }
  })

  it('ships the SIL OFL license text next to the font files', () => {
    for (const license of [
      'IBM-Plex-Sans-OFL.txt',
      'IBM-Plex-Mono-OFL.txt',
      'Inter-OFL.txt',
      'Noto-Sans-SC-OFL.txt',
    ]) {
      const file = `${publicDir}fonts/licenses/${license}`

      expect(existsSync(file), license).toBe(true)
    }
  })
})
