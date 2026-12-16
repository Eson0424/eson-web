import { computed, toValue } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCoverMeta } from '~/composables/useCoverMeta'

// 详情页封面的 head 契约：有封面时覆盖 app.vue 的默认 og:image / twitter:image 及其 alt，
// 没有封面时不输出任何条目（保持站点默认图，每页只有一个 og:image）。

const API_BASE = 'http://api.test:3001/api/v1'

interface HeadTag {
  key: string
  property?: string
  name?: string
  content: string
}

let headInputs: Array<() => { meta?: HeadTag[] }>

function headMeta(): HeadTag[] {
  return headInputs[0]?.().meta ?? []
}

beforeEach(() => {
  headInputs = []
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('toValue', toValue)
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { apiBase: API_BASE } }))
  vi.stubGlobal('useHead', (input: () => { meta?: HeadTag[] }) => {
    headInputs.push(input)
  })
})

describe('useCoverMeta', () => {
  it('emits og / twitter image and alt with the same dedup keys as the site defaults', () => {
    const { image } = useCoverMeta(
      () => ({ src: '/media/2026/09/cover.webp', alt: 'Cover alt' }),
      () => 'Work title',
    )

    expect(image.value).toEqual({
      src: 'http://api.test:3001/media/2026/09/cover.webp',
      alt: 'Cover alt',
    })
    expect(headMeta()).toEqual([
      { key: 'og:image', property: 'og:image', content: 'http://api.test:3001/media/2026/09/cover.webp' },
      { key: 'og:image:alt', property: 'og:image:alt', content: 'Cover alt' },
      { key: 'twitter:image', name: 'twitter:image', content: 'http://api.test:3001/media/2026/09/cover.webp' },
      { key: 'twitter:image:alt', name: 'twitter:image:alt', content: 'Cover alt' },
    ])
  })

  it('falls back to the content title when the cover has no alt', () => {
    useCoverMeta(() => ({ src: '/media/a.webp', alt: '  ' }), () => 'Work title')

    expect(headMeta()).toContainEqual({
      key: 'og:image:alt',
      property: 'og:image:alt',
      content: 'Work title',
    })
  })

  it('omits the alt tags when neither the cover nor the fallback provides one', () => {
    useCoverMeta(() => ({ src: '/media/a.webp', alt: '' }), () => '')

    expect(headMeta().map((tag) => tag.key)).toEqual(['og:image', 'twitter:image'])
  })

  it('emits nothing when there is no cover, so the site default image stays', () => {
    const { image } = useCoverMeta(() => undefined, () => 'Work title')

    expect(image.value).toBeNull()
    expect(headMeta()).toEqual([])
  })
})
