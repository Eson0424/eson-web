import { describe, expect, it } from 'vitest'
import { resolveExternalContentUrl } from '../../app/utils/external-url'

const SITE = 'https://esonji.cn'

describe('resolveExternalContentUrl', () => {
  it('removes links that point back to the current case study', () => {
    expect(
      resolveExternalContentUrl(
        'https://esonji.cn/work/amazon-ai',
        SITE,
        '/work/amazon-ai',
      ),
    ).toBeUndefined()
    expect(
      resolveExternalContentUrl(
        'https://production.example/work/amazon-ai',
        SITE,
        '/work/amazon-ai',
      ),
    ).toBeUndefined()
    expect(
      resolveExternalContentUrl(
        'https://esonji.cn/work/amazon-ai/',
        SITE,
        '/work/amazon-ai',
      ),
    ).toBeUndefined()
  })

  it('keeps a real external or different same-site destination', () => {
    expect(resolveExternalContentUrl('https://example.com/demo', SITE, '/work/amazon-ai')).toBe(
      'https://example.com/demo',
    )
    expect(resolveExternalContentUrl('https://esonji.cn/', SITE, '/work/eson-web')).toBe(
      'https://esonji.cn/',
    )
  })

  it('rejects empty, malformed and non-HTTP addresses', () => {
    expect(resolveExternalContentUrl(undefined, SITE, '/work/amazon-ai')).toBeUndefined()
    expect(resolveExternalContentUrl('', SITE, '/work/amazon-ai')).toBeUndefined()
    expect(resolveExternalContentUrl('javascript:alert(1)', SITE, '/work/amazon-ai')).toBeUndefined()
  })
})
