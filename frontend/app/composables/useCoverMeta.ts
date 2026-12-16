import type { MediaRef } from '~/types/content'
import { toCoverImage, type CoverImage } from '~/utils/cover'

/**
 * 详情页封面：统一解析 cover，并输出 og:image / twitter:image 及其 alt。
 *
 * meta 使用与 app.vue 默认图相同的 key，因此有封面时覆盖默认图与默认 alt，
 * 没有封面时不输出任何条目（保持站点默认图，每页只有一个 og:image）。
 */
export function useCoverMeta(
  cover: MaybeRefOrGetter<MediaRef | null | undefined>,
  altFallback: MaybeRefOrGetter<string | null | undefined>,
) {
  const runtimeConfig = useRuntimeConfig()

  const image = computed<CoverImage | null>(() =>
    toCoverImage(toValue(cover), {
      apiBase: runtimeConfig.public.apiBase,
      altFallback: toValue(altFallback),
    }),
  )

  useHead(() => {
    const coverImage = image.value

    if (!coverImage) {
      return {}
    }

    return {
      meta: [
        { key: 'og:image', property: 'og:image', content: coverImage.src },
        ...(coverImage.alt
          ? [{ key: 'og:image:alt', property: 'og:image:alt', content: coverImage.alt }]
          : []),
        { key: 'twitter:image', name: 'twitter:image', content: coverImage.src },
        ...(coverImage.alt
          ? [{ key: 'twitter:image:alt', name: 'twitter:image:alt', content: coverImage.alt }]
          : []),
      ],
    }
  })

  return { image }
}
