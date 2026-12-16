import type { MediaRef } from '~/types/content'

/**
 * API 媒体项 → Public 视图模型的映射（R-19 前位于已下线的 ~/services/work.service）。
 *
 * 旧 Public 内容 service 已删除，这里只保留仍被引用的映射函数。
 */

/** API 列表项（docs/API.md §10） */
export interface ApiMedia {
  url: string
  alt: string
  width?: number
  height?: number
}

/** API 返回 cover.url；前端视图模型使用 MediaRef.src（AGENTS §38 的映射层） */
export function toMediaRef(media?: ApiMedia): MediaRef | undefined {
  if (!media) {
    return undefined
  }

  return {
    src: media.url,
    alt: media.alt ?? '',
    width: media.width,
    height: media.height,
  }
}
